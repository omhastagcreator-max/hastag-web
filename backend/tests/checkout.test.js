import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { Readable } from 'node:stream';

process.env.RAZORPAY_KEY_ID = 'rzp_test_dummy';
process.env.RAZORPAY_KEY_SECRET = 'test_secret_123';
process.env.RAZORPAY_WEBHOOK_SECRET = 'whsec_test';
process.env.SUPABASE_URL = 'https://db.test';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'service_role_test';

const { __setFetch } = await import('../razorpay.js');
const { default: checkout } = await import('../checkout.js');
const { default: booking } = await import('../booking.js');

const PRODUCT = { id: '11111111-2222-3333-4444-555555555555', title: 'Meta Ads Management', price: 42465, icon_name: 'TrendingUp' };
const VIDEO = { id: '99999999-2222-3333-4444-555555555555', title: 'Some reel', price: 500, icon_name: 'InfluencerVideo' };
const CUSTOM = { id: '22222222-2222-3333-4444-555555555555', title: 'Website build', price: 0, icon_name: 'Layers' };

// ---- fake Razorpay + Supabase -------------------------------------------
let orders, payments, dbOrders, products;
beforeEach(() => {
  orders = new Map();
  payments = new Map();
  dbOrders = [];
  products = [PRODUCT, VIDEO, CUSTOM];
});
globalThis.__checkoutFake = async (url, init = {}) => {
  const u = new URL(url);
  const json = (status, data) => ({ ok: status < 300, status, json: async () => data, text: async () => JSON.stringify(data) });
  // Razorpay
  if (u.host === 'api.razorpay.com') {
    if (u.pathname === '/v1/orders' && init.method === 'POST') {
      const body = JSON.parse(init.body);
      const order = { id: `order_${orders.size + 1}`, status: 'created', ...body };
      orders.set(order.id, order);
      return json(200, order);
    }
    let m = u.pathname.match(/^\/v1\/orders\/([^/]+)$/);
    if (m) return orders.has(m[1]) ? json(200, orders.get(m[1])) : json(400, { error: { code: 'BAD_REQUEST_ERROR' } });
    m = u.pathname.match(/^\/v1\/payments\/([^/]+)(\/capture)?$/);
    if (m) {
      const p = payments.get(m[1]);
      if (!p) return json(400, { error: { code: 'BAD_REQUEST_ERROR' } });
      if (m[2]) p.status = 'captured';
      return json(200, p);
    }
  }
  // Supabase REST
  if (u.host === 'db.test') {
    assert.equal(init.headers?.apikey, 'service_role_test');
    if (u.pathname === '/rest/v1/strategy_bookings') return json(200, []);
    if (u.pathname === '/rest/v1/products') {
      const id = u.searchParams.get('id').replace('eq.', '');
      return json(200, products.filter((p) => p.id === id));
    }
    if (u.pathname === '/rest/v1/orders' && init.method === 'POST') {
      dbOrders.push(JSON.parse(init.body));
      return json(201, {});
    }
    if (u.pathname === '/rest/v1/orders') {
      const pid = u.searchParams.get('payment_id').replace('eq.', '');
      return json(200, dbOrders.filter((o) => o.payment_id === pid).map((_, i) => ({ id: i })));
    }
  }
  return json(404, {});
};
__setFetch(globalThis.__checkoutFake);

// ---- helpers ---------------------------------------------------------------
function call(handler, path, body, headers = {}) {
  const raw = typeof body === 'string' ? body : JSON.stringify(body);
  const req = Readable.from([Buffer.from(raw)]);
  req.method = 'POST';
  req.url = path;
  req.headers = { host: 'site.test', origin: 'https://site.test', ...headers };
  req.socket = { remoteAddress: `10.1.0.${Math.floor(Math.random() * 250)}` };
  return new Promise((resolve) => {
    const res = { setHeader() {}, end(d) { resolve({ status: this.statusCode, body: JSON.parse(d) }); } };
    handler(req, res);
  });
}
const create = (body, headers) => call(checkout, '/api/checkout?action=create', body, headers);
const verify = (body) => call(checkout, '/api/checkout?action=verify', body);
const sign = (o, p, secret = 'test_secret_123') => createHmac('sha256', secret).update(`${o}|${p}`).digest('hex');

// ---- tests -----------------------------------------------------------------
test('price comes from the database, not the browser', async () => {
  const r = await create({ productId: PRODUCT.id, amount: 1, price: 1 });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.amount, 4246500);
  const order = orders.get(r.body.orderId);
  assert.equal(order.amount, 4246500);
  assert.equal(order.notes.kind, 'product');
  assert.equal(order.notes.product_id, PRODUCT.id);
});

test('custom-priced items, portfolio videos, unknown and fake ids cannot be bought', async () => {
  assert.equal((await create({ productId: CUSTOM.id })).body.code, 'not_purchasable');
  assert.equal((await create({ productId: VIDEO.id })).status, 404);
  assert.equal((await create({ productId: '33333333-2222-3333-4444-555555555555' })).status, 404);
  assert.equal((await create({ productId: 'fallback-d2c' })).body.code, 'not_purchasable');
  assert.equal(orders.size, 0);
});

test('cross-site requests are refused', async () => {
  assert.equal((await create({ productId: PRODUCT.id }, { origin: 'https://evil.example' })).status, 403);
});

test('verified payment is recorded exactly once', async () => {
  const c = await create({ productId: PRODUCT.id });
  payments.set('pay_1', { id: 'pay_1', order_id: c.body.orderId, amount: 4246500, currency: 'INR', status: 'captured' });
  const body = { razorpay_order_id: c.body.orderId, razorpay_payment_id: 'pay_1', razorpay_signature: sign(c.body.orderId, 'pay_1') };
  const v = await verify(body);
  assert.equal(v.status, 200, JSON.stringify(v.body));
  assert.equal(v.body.status, 'paid');
  assert.equal(v.body.amount, 42465);
  assert.deepEqual(dbOrders, [{ product_id: PRODUCT.id, product_name: PRODUCT.title, amount: 42465, payment_id: 'pay_1' }]);
  await verify(body); // refresh / double submit
  assert.equal(dbOrders.length, 1);
});

test('forged signature, underpayment and foreign payments are rejected and not recorded', async () => {
  const c = await create({ productId: PRODUCT.id });
  payments.set('pay_2', { id: 'pay_2', order_id: c.body.orderId, amount: 4246500, currency: 'INR', status: 'captured' });
  let v = await verify({ razorpay_order_id: c.body.orderId, razorpay_payment_id: 'pay_2', razorpay_signature: sign(c.body.orderId, 'pay_2', 'nope') });
  assert.equal(v.status, 400);

  payments.set('pay_3', { id: 'pay_3', order_id: c.body.orderId, amount: 100, currency: 'INR', status: 'captured' });
  v = await verify({ razorpay_order_id: c.body.orderId, razorpay_payment_id: 'pay_3', razorpay_signature: sign(c.body.orderId, 'pay_3') });
  assert.equal(v.status, 400);

  payments.set('pay_4', { id: 'pay_4', order_id: 'order_other', amount: 4246500, currency: 'INR', status: 'captured' });
  v = await verify({ razorpay_order_id: c.body.orderId, razorpay_payment_id: 'pay_4', razorpay_signature: sign(c.body.orderId, 'pay_4') });
  assert.equal(v.status, 400);

  payments.set('pay_5', { id: 'pay_5', order_id: c.body.orderId, amount: 4246500, currency: 'INR', status: 'failed' });
  v = await verify({ razorpay_order_id: c.body.orderId, razorpay_payment_id: 'pay_5', razorpay_signature: sign(c.body.orderId, 'pay_5') });
  assert.equal(v.status, 402);

  assert.equal(dbOrders.length, 0);
});

test('orders not created by this API (e.g. a booking order id) are rejected', async () => {
  orders.set('order_foreign', { id: 'order_foreign', amount: 9900, currency: 'INR', notes: {} });
  payments.set('pay_6', { id: 'pay_6', order_id: 'order_foreign', amount: 9900, currency: 'INR', status: 'captured' });
  const v = await verify({ razorpay_order_id: 'order_foreign', razorpay_payment_id: 'pay_6', razorpay_signature: sign('order_foreign', 'pay_6') });
  assert.equal(v.status, 400);
  assert.equal(dbOrders.length, 0);
});

test('shared webhook records a product payment (once) when the browser never verified it', async () => {
  const c = await create({ productId: PRODUCT.id });
  const event = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: { id: 'pay_7', order_id: c.body.orderId, amount: 4246500, currency: 'INR', status: 'captured' } } } });
  const sig = createHmac('sha256', 'whsec_test').update(event).digest('hex');
  const r = await call(booking, '/api/booking?action=webhook', event, { 'x-razorpay-signature': sig });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  await call(booking, '/api/booking?action=webhook', event, { 'x-razorpay-signature': sig });
  assert.equal(dbOrders.length, 1);
  assert.equal(dbOrders[0].payment_id, 'pay_7');
});

test('webhook still records product payments when booking storage is down', async () => {
  const c = await create({ productId: PRODUCT.id });
  const event = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: { id: 'pay_8', order_id: c.body.orderId, amount: 4246500, currency: 'INR', status: 'captured' } } } });
  const sig = createHmac('sha256', 'whsec_test').update(event).digest('hex');
  const realFetchTable = products;
  // simulate the strategy_bookings table being missing
  __setFetch(((orig) => async (url, init) => (String(url).includes('strategy_bookings') ? { ok: false, status: 404, json: async () => ({}), text: async () => '' } : orig(url, init)))(globalThis.__checkoutFake));
  try {
    const r = await call(booking, '/api/booking?action=webhook', event, { 'x-razorpay-signature': sig });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    assert.equal(dbOrders.at(-1).payment_id, 'pay_8');
  } finally {
    __setFetch(globalThis.__checkoutFake);
  }
  assert.ok(realFetchTable);
});

test('clear 503 when payments are not configured', async () => {
  const s = process.env.RAZORPAY_KEY_SECRET;
  delete process.env.RAZORPAY_KEY_SECRET;
  try {
    const r = await create({ productId: PRODUCT.id });
    assert.equal(r.status, 503);
    assert.equal(r.body.code, 'payments_not_configured');
  } finally {
    process.env.RAZORPAY_KEY_SECRET = s;
  }
});
