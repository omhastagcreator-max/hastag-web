/**
 * Verified Meta Ads results.
 *
 * Every number below is read directly from the dashboard screenshots already on the site
 * (public/meta-r1…4.jpg = Meta Ads Manager, public/shopify-r1…4.jpg = Shopify Analytics).
 * Nothing is estimated. Fields set to null are NOT visible in those screenshots – fill them in
 * from your records. Empty fields are hidden on the live site and shown as "to fill in"
 * placeholders in the editor preview and local development.
 *
 * NOTE: the existing site presents the Meta and Shopify screenshots together as one client's
 * results. Confirm that before publishing (sameBrandConfirmed).
 */

export interface MetaPeriod {
  label: string; // period exactly as shown in Ads Manager's date picker
  spend: number; // "Total spent"
  purchases: number; // "Purchases – Total"
  avgRoas: number; // "Purchase ROAS – Average" (summary row)
  screenshot: string;
}

export interface StorePeriod {
  label: string;
  totalSales: number; // Shopify "Total sales" (all channels – not only ads)
  orders: number;
  aov: number;
  screenshot: string;
}

export interface CaseStudy {
  id: string;
  brand: string | null; // or industry, e.g. "D2C personal care brand"
  industry: string | null;
  objective: string | null;
  challenge: string | null;
  strategy: string[] | null;
  /** Revenue attributed to Meta Ads in Ads Manager (Purchase conversion value). Not visible in the screenshots. */
  adRevenue: string | null;
  sameBrandConfirmed: boolean;
  meta: MetaPeriod[];
  store: StorePeriod[];
}

export const META_CASE_STUDY: CaseStudy = {
  id: "d2c-meta-scale",
  brand: null,
  industry: "D2C e-commerce (Shopify)",
  objective: "Website purchases", // campaign result type shown in Ads Manager
  challenge: null,
  strategy: null,
  adRevenue: null,
  sameBrandConfirmed: false,
  meta: [
    { label: "Oct 26 – Nov 25, 2025", spend: 219922.75, purchases: 907, avgRoas: 12.92, screenshot: "/meta-r1.jpg" },
    { label: "Nov 25 – Dec 26, 2025", spend: 307926.55, purchases: 1298, avgRoas: 13.48, screenshot: "/meta-r2.jpg" },
    { label: "Dec 25, 2025 – Jan 30, 2026", spend: 412938, purchases: 1829, avgRoas: 13.39, screenshot: "/meta-r3.jpg" },
    { label: "Jan 25 – Feb 24, 2026", spend: 306317.58, purchases: 1670, avgRoas: 15.94, screenshot: "/meta-r4.jpg" },
  ],
  store: [
    { label: "Oct 25 – Nov 26, 2025", totalSales: 4689183.73, orders: 1569, aov: 2504.86, screenshot: "/shopify-r1.jpg" },
    { label: "Nov 25 – Dec 26, 2025", totalSales: 7322069.66, orders: 2245, aov: 2727.89, screenshot: "/shopify-r2.jpg" },
    { label: "Dec 25, 2025 – Jan 26, 2026", totalSales: 8128213.51, orders: 2732, aov: 2505.91, screenshot: "/shopify-r3.jpg" },
    { label: "Jan 25 – Feb 25, 2026", totalSales: 8492458.9, orders: 2921, aov: 2457.55, screenshot: "/shopify-r4.jpg" },
  ],
};

/** The whole case study window: first Ads Manager start date → last Ads Manager end date. */
export const MEASUREMENT_PERIOD = { start: "Oct 26, 2025", end: "Feb 24, 2026" };
export const measurementPeriod = `${MEASUREMENT_PERIOD.start} – ${MEASUREMENT_PERIOD.end}`;

export const inr = (n: number, opts: { decimals?: boolean } = {}) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: opts.decimals ? 2 : 0, minimumFractionDigits: 0 });

/** ₹46.9L / ₹1.2Cr style */
export const inrShort = (n: number) => (n >= 1e7 ? `₹${(n / 1e7).toFixed(2)}Cr` : n >= 1e5 ? `₹${(n / 1e5).toFixed(1)}L` : inr(n));
