/**
 * Product / package checkout API  (Vercel: /api/checkout · local dev: Vite middleware)
 *
 *   POST /api/checkout?action=create  { productId }  → Razorpay order at the price stored in Supabase
 *   POST /api/checkout?action=verify  Razorpay checkout response → signature + order + payment check
 *                                                   → recorded in Supabase `orders`
 *   Webhook: shares /api/booking?action=webhook (payment.captured / order.paid) – see booking.js.
 *
 * The browser never sends an amount. The price is read on the server from the `products` table,
 * written onto the Razorpay order, and re-read from Razorpay when verifying – so a tampered
 * client can't pay less, and nothing is recorded or shown as paid without a verified payment.
 *
 * Env (server-only): RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, SUPABASE_SERVICE_ROLE_KEY (recommended).
 * Without the service-role key the public anon key is used to read products / write orders,
 * exactly as the browser did before (see supabase/orders_hardening.sql).
 */
import {
  checkoutSignatureValid,
  confirmPayment,
  fail,
  http,
  parseJson,
  razorpay,
  razorpayConfig,
  rateLimit,
  readRaw,
  sameOrigin,
  sendJson,
} from './razorpay.js';

const MAX_PRICE_PAISE = 100_000_000; // ₹10 lakh – guards against a typo in /admin
const isUuid = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

function supabase() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) throw fail(503, 'Online payments are not configured yet.', { code: 'products_not_configured' });
  return { url, headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' } };
}

async function getProduct(id) {
  const db = supabase();
  const res = await http(`${db.url}/rest/v1/products?select=id,title,price,icon_name&limit=1&id=eq.${encodeURIComponent(id)}`, { headers: db.headers });
  if (!res.ok) throw fail(502, 'Could not load this product. Please try again.');
  const rows = await res.json();
  return rows[0] || null;
}

/** Idempotent: one row per Razorpay payment id (verify + webhook may both arrive). */
async function recordOrder(order, payment) {
  const db = supabase();
  const existing = await http(`${db.url}/rest/v1/orders?select=id&limit=1&payment_id=eq.${encodeURIComponent(payment.id)}`, { headers: db.headers });
  if (existing.ok && (await existing.json()).length) return true;
  const productId = order.notes?.product_id;
  const res = await http(`${db.url}/rest/v1/orders`, {
    method: 'POST',
    headers: { ...db.headers, Prefer: 'return=minimal' },
    body: JSON.stringify({
      product_id: isUuid(productId) ? productId : null,
      product_name: order.notes?.product_name || 'Product',
      amount: Number(order.amount) / 100,
      payment_id: payment.id,
    }),
  });
  if (!res.ok) {
    // The money is real and verified – never tell the customer it failed. Log loudly instead;
    // the payment is also visible in the Razorpay dashboard with the product in its notes.
    console.error('ORDER NOT RECORDED – payment verified but Supabase insert failed', payment.id, res.status, await res.text().catch(() => ''));
    return false;
  }
  return true;
}

async function create(req) {
  sameOrigin(req);
  rateLimit(req, 30, 'checkout');
  const { productId } = parseJson(await readRaw(req));
  if (!isUuid(productId)) throw fail(400, 'This item can’t be bought online – please book a strategy session instead.', { code: 'not_purchasable' });
  const { keyId } = razorpayConfig();
  const product = await getProduct(productId);
  if (!product || product.icon_name === 'InfluencerVideo') throw fail(404, 'Product not found.');
  const amount = Math.round(Number(product.price) * 100);
  if (!Number.isFinite(amount) || amount < 100 || amount > MAX_PRICE_PAISE) {
    throw fail(400, 'This item has custom pricing – please book a strategy session instead.', { code: 'not_purchasable' });
  }
  const name = String(product.title || 'Product').slice(0, 250);
  const order = await razorpay('/orders', {
    method: 'POST',
    body: { amount, currency: 'INR', receipt: `prod_${Date.now()}`.slice(0, 40), notes: { kind: 'product', product_id: product.id, product_name: name } },
  });
  return { orderId: order.id, keyId, amount, currency: 'INR', productName: name };
}

async function verify(req) {
  sameOrigin(req);
  rateLimit(req, 40, 'checkout-verify');
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = parseJson(await readRaw(req));
  if (![orderId, paymentId, signature].every((v) => typeof v === 'string' && v.length > 3 && v.length < 200)) throw fail(400, 'Invalid request.');
  if (!checkoutSignatureValid(orderId, paymentId, signature)) throw fail(400, 'Payment verification failed.', { code: 'bad_signature' });
  // The order (created by us) is the source of truth for product + amount.
  const order = await razorpay(`/orders/${encodeURIComponent(orderId)}`);
  if (order.notes?.kind !== 'product') throw fail(400, 'Unknown order.');
  const payment = await confirmPayment(paymentId, orderId, order.amount, order.currency);
  const recorded = await recordOrder(order, payment);
  return { status: 'paid', paymentId: payment.id, amount: Number(order.amount) / 100, currency: order.currency, productName: order.notes.product_name, recorded };
}

/** Called by the shared Razorpay webhook in booking.js for orders that aren't strategy-session bookings. */
export async function recordProductPaymentFromWebhook(payment) {
  if (payment?.status !== 'captured' || !payment.order_id) return { ok: true, ignored: true };
  const order = await razorpay(`/orders/${encodeURIComponent(payment.order_id)}`);
  if (order.notes?.kind !== 'product' || Number(order.amount) !== Number(payment.amount) || order.currency !== payment.currency) return { ok: true, ignored: true };
  await recordOrder(order, payment);
  return { ok: true };
}

export default async function handler(req, res) {
  try {
    const url = new URL(req.url, 'http://localhost');
    const action = url.searchParams.get('action');
    if (req.method !== 'POST') throw fail(405, 'Method not allowed');
    if (action === 'create') return sendJson(res, 200, await create(req));
    if (action === 'verify') return sendJson(res, 200, await verify(req));
    throw fail(404, 'Unknown action');
  } catch (e) {
    if (!e.status) console.error('Checkout API error:', e);
    return sendJson(res, e.status || 500, { error: e.status ? e.message : 'Something went wrong. Please try again.', ...(e.extra || {}) });
  }
}
