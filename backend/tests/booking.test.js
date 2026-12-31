import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { mkdtemp } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';

process.env.CMS_DATA_DIR = await mkdtemp(path.join(os.tmpdir(), 'booking-test-'));
delete process.env.VERCEL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
process.env.RAZORPAY_KEY_ID = 'rzp_test_dummy';
process.env.RAZORPAY_KEY_SECRET = 'test_secret_123';
process.env.RAZORPAY_WEBHOOK_SECRET = 'whsec_test';

const { default: handler, __setFetch } = await import('../booking.js');

// ---- fake Razorpay -------------------------------------------------------
let orders, payments, orderCalls;
beforeEach(() => { orders = new Map(); payments = new Map(); orderCalls = 0; });
__setFetch(async (url, init = {}) => {
  const u = new URL(url);
  const json = (status, data) => ({ ok: status < 300, status, json: async () => data, text: async () => JSON.stringify(data) });
  if (u.pathname === '/v1/orders' && init.method === 'POST') {
    orderCalls++;
    const body = JSON.parse(init.body);
    const order = { id: `order_${orderCalls}${Date.now()}`, ...body };
    orders.set(order.id, order);
    return json(200, order);
  }
  const m = u.pathname.match(/^\/v1\/payments\/([^/]+)(\/capture)?$/);
  if (m) {
    const p = payments.get(m[1]);
    if (!p) return json(404, { error: { code: 'BAD_REQUEST_ERROR' } });
    if (m[2]) p.status = 'captured';
    return json(200, p);
  }
  return json(404, {});
});

// ---- helpers ---------------------------------------------------------------
function call(action, body, { method = 'POST', headers = {}, query = '' } = {}) {
  const raw = body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body);
  const req = Readable.from(raw ? [Buffer.from(raw)] : []);
  req.method = method;
  req.url = `/api/booking?action=${action}${query}`;
  req.headers = { host: 'site.test', origin: 'https://site.test', ...headers };
  req.socket = { remoteAddress: `10.0.0.${Math.floor(Math.random() * 250)}` };
  return new Promise((resolve) => {
    const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(d) { resolve({ status: this.statusCode, body: JSON.parse(d) }); } };
    handler(req, res);
  });
}
const sign = (orderId, paymentId, secret = 'test_secret_123') => createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
let n = 0;
const submission = (over = {}) => ({
  idempotencyKey: `test-key-${Date.now()}-${++n}-abcdef`,
  answers: { service: 'meta', businessType: 'd2c', stage: '5-20l', adSpend: '1-5l', challenge: 'low-roas' },
  contact: { name: 'Test Founder', business: 'Test Brand', email: `founder${n}@example.com`, whatsapp: `98765 ${String(43210 + n).padStart(5, '0')}`, presence: '@testbrand' },
  ...over,
});

// ---- tests -----------------------------------------------------------------
test('rejects incomplete questionnaires and conditional answers from the wrong branch', async () => {
  const bad = submission();
  delete bad.answers.adSpend;
  let r = await call('create', bad);
  assert.equal(r.status, 400);
  assert.ok(r.body.fields.includes('adSpend'));

  const wrongBranch = submission({ answers: { service: 'ugc', businessType: 'd2c', stage: 'starting', videoBudget: '10-25k', challenge: 'low-roas' } });
  r = await call('create', wrongBranch);
  assert.equal(r.status, 400);
  assert.deepEqual(r.body.fields, ['challenge']);
});

test('rejects cross-site requests', async () => {
  const r = await call('create', submission(), { headers: { origin: 'https://evil.example' } });
  assert.equal(r.status, 403);
});

test('full flow: create → verify signature → paid; repeat create/verify is idempotent', async () => {
  const sub = submission();
  const created = await call('create', sub);
  assert.equal(created.status, 200, JSON.stringify(created.body));
  assert.equal(created.body.status, 'pending');
  assert.equal(created.body.amount, 9900);
  assert.equal(created.body.keyId, 'rzp_test_dummy');
  assert.equal(orders.get(created.body.orderId).amount, 9900);

  // Same session clicking "pay" again reuses the same order
  const again = await call('create', sub);
  assert.equal(again.body.orderId, created.body.orderId);
  assert.equal(orderCalls, 1);

  payments.set('pay_1', { id: 'pay_1', order_id: created.body.orderId, amount: 9900, currency: 'INR', status: 'captured' });
  const v = await call('verify', { bookingId: created.body.bookingId, razorpay_order_id: created.body.orderId, razorpay_payment_id: 'pay_1', razorpay_signature: sign(created.body.orderId, 'pay_1') });
  assert.equal(v.status, 200, JSON.stringify(v.body));
  assert.equal(v.body.status, 'paid');
  assert.match(v.body.reference, /^HC-[0-9A-F]{8}$/);

  const v2 = await call('verify', { bookingId: created.body.bookingId, razorpay_order_id: created.body.orderId, razorpay_payment_id: 'pay_1', razorpay_signature: sign(created.body.orderId, 'pay_1') });
  assert.equal(v2.body.status, 'paid');

  const s = await call('status', undefined, { method: 'GET', query: `&id=${created.body.bookingId}` });
  assert.deepEqual(Object.keys(s.body).sort(), ['bookingId', 'paidAt', 'reference', 'status']); // no personal data
  assert.equal(s.body.status, 'paid');

  // Same session after paying → returns paid, no new order
  const after = await call('create', sub);
  assert.equal(after.body.status, 'paid');
  assert.equal(orderCalls, 1);

  // A new session with the same email → already booked, no second ₹99
  const dup = await call('create', submission({ contact: { ...sub.contact, whatsapp: '9123456780' } }));
  assert.equal(dup.body.status, 'already_booked');
  // …or the same WhatsApp number written differently
  const dup2 = await call('create', submission({ contact: { ...sub.contact, email: 'other@example.com', whatsapp: '+91 ' + sub.contact.whatsapp.replace(' ', '-') } }));
  assert.equal(dup2.body.status, 'already_booked');
  assert.equal(orderCalls, 1);
});

test('forged signature is rejected and booking stays pending', async () => {
  const created = await call('create', submission());
  payments.set('pay_2', { id: 'pay_2', order_id: created.body.orderId, amount: 9900, currency: 'INR', status: 'captured' });
  const v = await call('verify', { bookingId: created.body.bookingId, razorpay_order_id: created.body.orderId, razorpay_payment_id: 'pay_2', razorpay_signature: sign(created.body.orderId, 'pay_2', 'wrong-secret') });
  assert.equal(v.status, 400);
  const s = await call('status', undefined, { method: 'GET', query: `&id=${created.body.bookingId}` });
  assert.equal(s.body.status, 'pending');
});

test('valid signature but wrong amount / other order is rejected', async () => {
  const created = await call('create', submission());
  payments.set('pay_3', { id: 'pay_3', order_id: created.body.orderId, amount: 100, currency: 'INR', status: 'captured' });
  let v = await call('verify', { bookingId: created.body.bookingId, razorpay_order_id: created.body.orderId, razorpay_payment_id: 'pay_3', razorpay_signature: sign(created.body.orderId, 'pay_3') });
  assert.equal(v.status, 400);
  payments.set('pay_4', { id: 'pay_4', order_id: 'order_other', amount: 9900, currency: 'INR', status: 'captured' });
  v = await call('verify', { bookingId: created.body.bookingId, razorpay_order_id: created.body.orderId, razorpay_payment_id: 'pay_4', razorpay_signature: sign(created.body.orderId, 'pay_4') });
  assert.equal(v.status, 400);
});

test('authorized (not yet captured) payment is captured before confirming', async () => {
  const created = await call('create', submission());
  payments.set('pay_5', { id: 'pay_5', order_id: created.body.orderId, amount: 9900, currency: 'INR', status: 'authorized' });
  const v = await call('verify', { bookingId: created.body.bookingId, razorpay_order_id: created.body.orderId, razorpay_payment_id: 'pay_5', razorpay_signature: sign(created.body.orderId, 'pay_5') });
  assert.equal(v.body.status, 'paid');
  assert.equal(payments.get('pay_5').status, 'captured');
});

test('webhook marks the booking paid only with a valid signature', async () => {
  const created = await call('create', submission());
  const event = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: { id: 'pay_6', order_id: created.body.orderId, amount: 9900, currency: 'INR', status: 'captured' } } } });
  const bad = await call('webhook', event, { headers: { 'x-razorpay-signature': 'nope' } });
  assert.equal(bad.status, 400);
  const good = await call('webhook', event, { headers: { 'x-razorpay-signature': createHmac('sha256', 'whsec_test').update(event).digest('hex') } });
  assert.equal(good.status, 200);
  const s = await call('status', undefined, { method: 'GET', query: `&id=${created.body.bookingId}` });
  assert.equal(s.body.status, 'paid');
});

test('reports a clear 503 (and stores nothing) when payments are not configured', async () => {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  delete process.env.RAZORPAY_KEY_SECRET;
  try {
    const r = await call('create', submission());
    assert.equal(r.status, 503);
    assert.equal(r.body.code, 'payments_not_configured');
  } finally {
    process.env.RAZORPAY_KEY_SECRET = secret;
  }
});

test('coupon: checked by the server and saved with the booking; unknown codes are dropped', async () => {
  process.env.COUPONS = 'NEW10:10%';
  let r = await call('coupon', { code: 'new10' });
  assert.deepEqual([r.status, r.body], [200, { code: 'NEW10', percent: 10 }]);
  r = await call('coupon', { code: 'FAKE' });
  assert.equal(r.status, 404);
  r = await call('create', submission({ plan: 'Meta Ads', coupon: 'NEW10' }));
  assert.equal(r.status, 200);
  assert.equal(orders.get(r.body.orderId).notes.coupon, 'NEW10 (10% off)');
  assert.equal(orders.get(r.body.orderId).notes.selected_plan, 'Meta Ads');
  assert.equal(orders.get(r.body.orderId).amount, 9900); // the call fee never changes
  r = await call('create', submission({ coupon: 'FAKE' }));
  assert.equal(orders.get(r.body.orderId).notes.coupon, undefined);
});
