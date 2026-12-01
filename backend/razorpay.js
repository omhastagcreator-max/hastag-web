/**
 * Shared server helpers for Razorpay-backed endpoints (/api/booking, /api/checkout).
 * Server-only: reads RAZORPAY_KEY_SECRET etc. from process.env – never import from src/.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';

const RZP = 'https://api.razorpay.com/v1';
const MAX_BODY = 64_000;

export const fail = (status, message, extra = {}) => Object.assign(new Error(message), { status, extra });

export const safeEqual = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

export function razorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID; // key id is public
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !secret) throw fail(503, 'Online payments are not configured yet.', { code: 'payments_not_configured' });
  return { keyId, secret };
}

/** Injectable for tests. */
let fetchImpl = (...args) => fetch(...args);
export function __setFetch(fn) { fetchImpl = fn; }
export const http = (...args) => fetchImpl(...args);

export async function razorpay(path, { method = 'GET', body } = {}) {
  const { keyId, secret } = razorpayConfig();
  const res = await fetchImpl(RZP + path, {
    method,
    headers: {
      Authorization: 'Basic ' + Buffer.from(`${keyId}:${secret}`).toString('base64'),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('Razorpay API error', path, res.status, data?.error?.code, data?.error?.description);
    throw fail(502, 'The payment provider could not be reached. Please try again.');
  }
  return data;
}

/** Razorpay Checkout signature: HMAC_SHA256(order_id|payment_id, key_secret). */
export function checkoutSignatureValid(orderId, paymentId, signature) {
  const { secret } = razorpayConfig();
  const expected = createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  return typeof signature === 'string' && safeEqual(expected, signature);
}

/**
 * Fetch a payment and make sure it is a completed payment of `amount` paise for `orderId`.
 * Captures it first if it is only authorized (accounts without auto-capture).
 */
export async function confirmPayment(paymentId, orderId, amount, currency = 'INR') {
  let p = await razorpay(`/payments/${encodeURIComponent(paymentId)}`);
  if (p.order_id !== orderId) throw fail(400, 'Payment does not belong to this order.');
  if (Number(p.amount) !== Number(amount) || p.currency !== currency) throw fail(400, 'Payment amount mismatch.');
  if (p.status === 'authorized') {
    p = await razorpay(`/payments/${encodeURIComponent(paymentId)}/capture`, { method: 'POST', body: { amount: Number(amount), currency } });
  }
  if (p.status !== 'captured') throw fail(402, 'Payment was not completed.', { code: 'payment_not_captured' });
  return p;
}

export async function readRaw(req) {
  if (req.body !== undefined && req.body !== null) {
    return typeof req.body === 'string' ? req.body : Buffer.isBuffer(req.body) ? req.body.toString() : JSON.stringify(req.body);
  }
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX_BODY) throw fail(413, 'Request too large');
    chunks.push(c);
  }
  return Buffer.concat(chunks).toString();
}

export const parseJson = (raw) => { try { return JSON.parse(raw || '{}'); } catch { throw fail(400, 'Invalid JSON'); } };

const attempts = new Map(); // best-effort per-instance rate limit
export function rateLimit(req, limit = 20, bucket = '') {
  const ip = String(req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  const key = `${bucket}:${ip}`;
  const t = Date.now();
  if (attempts.size > 5000) for (const [k, v] of attempts) if (v.until < t) attempts.delete(k);
  const e = attempts.get(key) || { n: 0, until: t + 10 * 60_000 };
  if (e.until < t) { e.n = 0; e.until = t + 10 * 60_000; }
  if (++e.n > limit) throw fail(429, 'Too many attempts. Please wait a few minutes and try again.');
  attempts.set(key, e);
}

export function sameOrigin(req) {
  const origin = req.headers.origin;
  let host;
  try { host = origin && new URL(origin).host; } catch { /* invalid */ }
  if (!host || host !== req.headers.host) throw fail(403, 'Request must come from this website.');
}

export function sendJson(res, code, data) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(data));
}
