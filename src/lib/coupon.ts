export interface Coupon {
  code: string;
  percent?: number;
  amount?: number;
}

/** Price after the coupon. Never goes below ₹0. */
export const couponPrice = (price: number, c: Coupon | null) => (c ? Math.max(0, price - (c.percent ? Math.round((price * c.percent) / 100) : c.amount || 0)) : price);

export const couponLabel = (c: Coupon) => (c.percent ? `${c.percent}% off` : `₹${(c.amount || 0).toLocaleString("en-IN")} off`);

/** Asks the server if the code is valid. Throws an Error with a message that can be shown to the visitor. */
export async function checkCoupon(code: string): Promise<Coupon> {
  let r: Response;
  try {
    r = await fetch("/api/booking?action=coupon", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
  } catch {
    throw new Error("Couldn't check the code. Please try again.");
  }
  const d = await r.json().catch(() => null);
  if (r.ok && d?.code) return d as Coupon;
  throw new Error((r.status === 404 || r.status === 429) && d?.error ? d.error : "Couldn't check the code. Please try again.");
}
