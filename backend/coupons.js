/**
 * Coupon codes for the service pages. Kept on the server so the list is never in the public website code.
 *
 * Set COUPONS on Vercel (Settings → Environment Variables), then redeploy. Comma-separated:
 *   NEWYEAR10:10%                 10% off, no end date
 *   SAVE5000:5000                 ₹5,000 off
 *   JAN15:15%:2027-01-31          15% off, last day 31 Jan 2027 (India time)
 */
const today = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);

/** @returns {{ code: string, percent?: number, amount?: number } | null} null = unknown, expired or badly written */
export function findCoupon(input) {
  const code = String(input ?? '').trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,30}$/.test(code)) return null;
  for (const entry of (process.env.COUPONS || '').split(',')) {
    const [name = '', value = '', until = ''] = entry.split(':').map((s) => s.trim());
    if (name.toUpperCase() !== code) continue;
    if (until && (!/^\d{4}-\d{2}-\d{2}$/.test(until) || until < today())) return null;
    const m = value.match(/^(\d{1,7})(%?)$/);
    const n = m ? Number(m[1]) : 0;
    if (!n || (m[2] && n > 90)) return null;
    return m[2] ? { code, percent: n } : { code, amount: n };
  }
  return null;
}

export const couponText = (c) => `${c.code} (${c.percent ? `${c.percent}% off` : `Rs ${c.amount} off`})`;
