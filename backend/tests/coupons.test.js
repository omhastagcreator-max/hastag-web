import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findCoupon } from '../coupons.js';

test('coupons: percent, amount, end date, bad values', () => {
  process.env.COUPONS = 'New10:10%, SAVE5000:5000 ,OLD:20%:2020-01-31,LATER:15%:2099-12-31,FREE:100%,BROKEN:abc,BADDATE:5%:31-01-2099';
  assert.deepEqual(findCoupon(' new10 '), { code: 'NEW10', percent: 10 });
  assert.deepEqual(findCoupon('SAVE5000'), { code: 'SAVE5000', amount: 5000 });
  assert.deepEqual(findCoupon('later'), { code: 'LATER', percent: 15 });
  for (const bad of ['OLD', 'FREE', 'BROKEN', 'BADDATE', 'NOPE', '', null, 'NEW10:10%', '<b>']) assert.equal(findCoupon(bad), null, String(bad));
  delete process.env.COUPONS;
  assert.equal(findCoupon('NEW10'), null);
});
