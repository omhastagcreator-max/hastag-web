import { expect, it } from "vitest";
import { couponPrice } from "@/lib/coupon";

it("applies percent and rupee coupons and never goes below zero", () => {
  expect(couponPrice(42465, { code: "A", percent: 10 })).toBe(38218);
  expect(couponPrice(42465, { code: "A", amount: 5000 })).toBe(37465);
  expect(couponPrice(3000, { code: "A", amount: 5000 })).toBe(0);
  expect(couponPrice(3000, null)).toBe(3000);
});
