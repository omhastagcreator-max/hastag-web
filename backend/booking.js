/**
 * ₹99 strategy-session booking API  (Vercel: /api/booking · local dev: Vite middleware)
 *
 *   POST /api/booking?action=create   questionnaire → stored lead + Razorpay order
 *   POST /api/booking?action=verify   Razorpay checkout response → signature + payment check → paid
 *   POST /api/booking?action=webhook  Razorpay webhook (payment.captured / order.paid) – safety net
 *   POST /api/booking?action=coupon   check a coupon code (see coupons.js)
 *   GET  /api/booking?action=status&id=…  booking status only (no personal data)
 *
 * Secrets are server-only (never VITE_-prefixed):
 *   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET (optional, for the webhook)
 *   SUPABASE_SERVICE_ROLE_KEY (+ SUPABASE_URL or VITE_SUPABASE_URL) – optional; otherwise the
 *   private Vercel Blob store (BLOB_READ_WRITE_TOKEN) / local .cms-data folder is used.
 *
 * A booking is only ever marked "paid" after the Razorpay signature is verified with the secret
 * AND the payment fetched from Razorpay matches the order and amount.
 */
import { createHash, createHmac, randomUUID } from 'node:crypto';
import { privateStore } from './cms.js';
import {
  __setFetch,
  checkoutSignatureValid,
  confirmPayment as confirmRazorpayPayment,
  fail,
  http,
  parseJson as parse,
  razorpay,
  razorpayConfig,
  rateLimit,
  readRaw,
  safeEqual,
  sameOrigin,
  sendJson,
} from './razorpay.js';
import { recordProductPaymentFromWebhook } from './checkout.js';
import { couponText, findCoupon } from './coupons.js';
import {
  BOOKING_AMOUNT_PAISE,
  BOOKING_CURRENCY,
  normalizePhone,
  summarize,
  validateSubmission,
} from '../src/lib/booking/config.js';

const DUPLICATE_WINDOW_DAYS = 30;

const sha = (v) => createHash('sha256').update(String(v)).digest('hex');
const now = () => new Date().toISOString();
const reference = (id) => 'HC-' + id.replace(/-/g, '').slice(0, 8).toUpperCase();

export { __setFetch }; // tests inject a fake Razorpay/Supabase through this

// ---------------------------------------------------------------------------
// storage – Supabase (service role, server-only) or private Blob / local files
// ---------------------------------------------------------------------------
function supabaseRepo() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  const table = `${url}/rest/v1/strategy_bookings`;
  const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  const q = (v) => encodeURIComponent(v);
  const one = async (query) => {
    const res = await http(`${table}?select=*&limit=1&${query}`, { headers });
    if (!res.ok) throw fail(500, 'Booking storage error');
    const rows = await res.json();
    return rows[0] ? fromRow(rows[0]) : null;
  };
  const toRow = (b) => ({
    id: b.id, idempotency_key: b.idempotencyKey, status: b.status, service: b.answers.service,
    answers: b.answers, contact: b.contact, email: b.email, phone: b.phone,
    amount: b.amount, currency: b.currency, razorpay_order_id: b.orderId || null,
    razorpay_payment_id: b.paymentId || null, source: b.source || null,
    created_at: b.createdAt, updated_at: b.updatedAt, paid_at: b.paidAt || null,
  });
  const fromRow = (r) => ({
    id: r.id, idempotencyKey: r.idempotency_key, status: r.status, answers: r.answers, contact: r.contact,
    email: r.email, phone: r.phone, amount: r.amount, currency: r.currency, orderId: r.razorpay_order_id,
    paymentId: r.razorpay_payment_id, source: r.source, createdAt: r.created_at, updatedAt: r.updated_at, paidAt: r.paid_at,
  });
  return {
    get: (id) => one(`id=eq.${q(id)}`),
    byIdempotencyKey: (k) => one(`idempotency_key=eq.${q(k)}`),
    byOrder: (o) => one(`razorpay_order_id=eq.${q(o)}`),
    paidByContact: (email, phone, since) =>
      one(`status=eq.paid&paid_at=gte.${q(since)}&or=${q(`(email.eq."${email}",phone.eq."${phone}")`)}`),
    async save(b) {
      const res = await http(`${table}?on_conflict=id`, {
        method: 'POST',
        headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(toRow(b)),
      });
      if (!res.ok) {
        console.error('Supabase save failed', res.status, await res.text().catch(() => ''));
        throw fail(500, 'Booking storage error');
      }
    },
  };
}

function blobRepo() {
  let s;
  const st = async () => {
    if (!s) {
      try { s = await privateStore(); }
      catch (e) { throw fail(503, 'Online booking is not configured yet.', { code: 'storage_not_configured' }); }
    }
    return s;
  };
  const read = async (key) => {
    const bytes = await (await st()).get(key);
    return bytes ? JSON.parse(bytes.toString()) : null;
  };
  const write = async (key, value) => (await st()).put(key, Buffer.from(JSON.stringify(value)));
  const viaIndex = async (key) => {
    const idx = await read(key);
    return idx ? read(`bookings/${idx.id}.json`) : null;
  };
  return {
    get: (id) => read(`bookings/${id}.json`),
    byIdempotencyKey: (k) => viaIndex(`booking-index/idem/${sha(k)}.json`),
    byOrder: (o) => viaIndex(`booking-index/order/${sha(o)}.json`),
    async paidByContact(email, phone, since) {
      for (const k of [`booking-index/paid/${sha(email)}.json`, `booking-index/paid/${sha(phone)}.json`]) {
        const idx = await read(k);
        if (idx && idx.paidAt >= since) return read(`bookings/${idx.id}.json`);
      }
      return null;
    },
    async save(b) {
      await write(`bookings/${b.id}.json`, b);
      await write(`booking-index/idem/${sha(b.idempotencyKey)}.json`, { id: b.id });
      if (b.orderId) await write(`booking-index/order/${sha(b.orderId)}.json`, { id: b.id });
      if (b.status === 'paid') {
        await write(`booking-index/paid/${sha(b.email)}.json`, { id: b.id, paidAt: b.paidAt });
        await write(`booking-index/paid/${sha(b.phone)}.json`, { id: b.id, paidAt: b.paidAt });
      }
    },
  };
}

const repo = () => supabaseRepo() || blobRepo();

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------
const clip = (v, n) => String(v ?? '').trim().slice(0, n);

function publicView(b) {
  return { status: b.status, bookingId: b.id, reference: reference(b.id), paidAt: b.paidAt || undefined };
}

async function markPaid(r, booking, payment) {
  if (booking.status === 'paid') return booking;
  const paid = { ...booking, status: 'paid', paymentId: payment.id, paidAt: now(), updatedAt: now() };
  await r.save(paid);
  return paid;
}

const confirmPayment = (booking, paymentId) => confirmRazorpayPayment(paymentId, booking.orderId, BOOKING_AMOUNT_PAISE, BOOKING_CURRENCY);

// ---------------------------------------------------------------------------
// actions
// ---------------------------------------------------------------------------
async function create(req) {
  sameOrigin(req);
  rateLimit(req);
  const body = parse(await readRaw(req));
  const answers = body.answers || {};
  const contact = body.contact || {};
  const idempotencyKey = clip(body.idempotencyKey, 80);
  if (!/^[\w-]{16,80}$/.test(idempotencyKey)) throw fail(400, 'Invalid request.');
  const errors = validateSubmission(answers, contact);
  if (errors.length) throw fail(400, 'Please complete every question.', { fields: errors });

  const cleanAnswers = Object.fromEntries(
    ['service', 'businessType', 'stage', 'videoBudget', 'adSpend', 'challenge'].filter((k) => answers[k]).map((k) => [k, clip(answers[k], 40)]),
  );
  const cleanContact = {
    name: clip(contact.name, 120),
    business: clip(contact.business, 120),
    email: clip(contact.email, 160).toLowerCase(),
    whatsapp: clip(contact.whatsapp, 30),
    presence: clip(contact.presence, 200),
  };
  // The coupon is checked again here: only a code the server knows is saved with the booking.
  const coupon = findCoupon(body.coupon);
  const plan = clip(body.plan, 60);
  const picked = [plan, coupon && `coupon ${couponText(coupon)}`].filter(Boolean).join(' · ');
  const email = cleanContact.email;
  const phone = normalizePhone(cleanContact.whatsapp);
  const r = repo();

  // Same questionnaire session again (double click, retry, page refresh) → same booking & order.
  let booking = await r.byIdempotencyKey(idempotencyKey);
  if (booking?.status === 'paid') return publicView(booking);

  // Already paid for a session recently → don't take a second ₹99.
  const since = new Date(Date.now() - DUPLICATE_WINDOW_DAYS * 86400_000).toISOString();
  const existing = await r.paidByContact(email, phone, since);
  if (existing && existing.id !== booking?.id) {
    return { status: 'already_booked', bookingId: existing.id, reference: reference(existing.id) };
  }

  const { keyId } = razorpayConfig(); // fail early (503) before storing anything if payments are off
  const t = now();
  booking = {
    ...(booking || { id: randomUUID(), idempotencyKey, createdAt: t, amount: BOOKING_AMOUNT_PAISE, currency: BOOKING_CURRENCY }),
    status: 'pending',
    answers: cleanAnswers,
    contact: cleanContact,
    email,
    phone,
    source: clip([picked, body.source].filter(Boolean).join(' · '), 240),
    updatedAt: t,
  };

  if (!booking.orderId) {
    const notes = { booking_id: booking.id, name: cleanContact.name.slice(0, 250), business: cleanContact.business.slice(0, 250), email, whatsapp: phone };
    for (const [k, v] of summarize(cleanAnswers)) notes[k.toLowerCase().replace(/\W+/g, '_')] = String(v).slice(0, 250);
    if (plan) notes.selected_plan = plan;
    if (coupon) notes.coupon = couponText(coupon);
    const order = await razorpay('/orders', {
      method: 'POST',
      body: { amount: BOOKING_AMOUNT_PAISE, currency: BOOKING_CURRENCY, receipt: booking.id.slice(0, 40), notes },
    });
    booking.orderId = order.id;
  }
  await r.save(booking);

  return {
    status: 'pending',
    bookingId: booking.id,
    reference: reference(booking.id),
    orderId: booking.orderId,
    keyId,
    amount: BOOKING_AMOUNT_PAISE,
    currency: BOOKING_CURRENCY,
  };
}

async function coupon(req) {
  sameOrigin(req);
  rateLimit(req, 15, 'coupon');
  const found = findCoupon(parse(await readRaw(req)).code);
  if (!found) throw fail(404, 'This code is not valid.');
  return found;
}

async function verify(req) {
  sameOrigin(req);
  rateLimit(req, 40);
  const body = parse(await readRaw(req));
  const { bookingId, razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = body;
  if (![bookingId, orderId, paymentId, signature].every((v) => typeof v === 'string' && v.length > 3 && v.length < 200)) throw fail(400, 'Invalid request.');
  razorpayConfig();
  const r = repo();
  const booking = await r.get(bookingId);
  if (!booking || booking.orderId !== orderId) throw fail(404, 'Booking not found.');
  if (booking.status === 'paid') return publicView(booking); // already confirmed (refresh / webhook first)

  if (!checkoutSignatureValid(orderId, paymentId, signature)) throw fail(400, 'Payment verification failed.', { code: 'bad_signature' });

  const payment = await confirmPayment(booking, paymentId);
  return publicView(await markPaid(r, booking, payment));
}

async function webhook(req) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) throw fail(503, 'Webhook not configured.');
  const raw = await readRaw(req);
  const sig = req.headers['x-razorpay-signature'];
  const expected = createHmac('sha256', secret).update(raw).digest('hex');
  if (typeof sig !== 'string' || !safeEqual(expected, sig)) throw fail(400, 'Invalid signature.');
  const event = parse(raw);
  const payment = event?.payload?.payment?.entity;
  if (!['payment.captured', 'order.paid'].includes(event.event) || !payment?.order_id) return { ok: true, ignored: true };
  const r = repo();
  let booking;
  try {
    booking = await r.byOrder(payment.order_id);
  } catch (e) {
    // Booking storage unavailable – a product purchase must still be recorded.
    const product = await recordProductPaymentFromWebhook(payment);
    if (!product.ignored) return product;
    throw e;
  }
  // Not a strategy-session booking → maybe a product purchase from /api/checkout.
  if (!booking) return recordProductPaymentFromWebhook(payment);
  if (Number(payment.amount) !== BOOKING_AMOUNT_PAISE || payment.currency !== BOOKING_CURRENCY || payment.status !== 'captured') return { ok: true, ignored: true };
  await markPaid(r, booking, payment);
  return { ok: true };
}

async function status(req, url) {
  const id = url.searchParams.get('id') || '';
  if (!/^[0-9a-f-]{36}$/.test(id)) throw fail(400, 'Invalid booking id.');
  const booking = await repo().get(id);
  if (!booking) throw fail(404, 'Booking not found.');
  return publicView(booking);
}

export default async function handler(req, res) {
  const send = (code, data) => sendJson(res, code, data);
  try {
    const url = new URL(req.url, 'http://localhost');
    const action = url.searchParams.get('action');
    if (req.method === 'GET' && action === 'status') return send(200, await status(req, url));
    if (req.method !== 'POST') throw fail(405, 'Method not allowed');
    if (action === 'create') return send(200, await create(req));
    if (action === 'coupon') return send(200, await coupon(req));
    if (action === 'verify') return send(200, await verify(req));
    if (action === 'webhook') return send(200, await webhook(req));
    throw fail(404, 'Unknown action');
  } catch (e) {
    if (!e.status) console.error('Booking API error:', e);
    return send(e.status || 500, { error: e.status ? e.message : 'Something went wrong. Please try again.', ...(e.extra || {}) });
  }
}
