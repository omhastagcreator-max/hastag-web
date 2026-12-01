/**
 * Launch switches.
 *
 * NEW_SERVICE_PAGES = false (current):
 *   - /video-production, /meta-ads and /book-session are hidden (404).
 *   - /influencer-ugc and /performance-marketing show their original designs
 *     (the UGC page uses the real videos from the Video Library sheet).
 *   - Every "book" button goes to the free strategy form on the homepage, as before.
 *     The ₹99 questionnaire + payment flow stays switched off.
 *   - Homepage redesign, the fixed "11 Years" section and the real videos are live.
 *
 * To launch the new pages: set this to true, then add back the two redirects listed
 * in LAUNCH_CHECKLIST.md to vercel.json, and add the Razorpay keys (BOOKING_SETUP.md).
 */
export const NEW_SERVICE_PAGES = false;

/** Where the "Video production" and "Meta Ads" links point, depending on the switch. */
export const ROUTES = {
  video: NEW_SERVICE_PAGES ? "/video-production" : "/influencer-ugc",
  meta: NEW_SERVICE_PAGES ? "/meta-ads" : "/performance-marketing",
  /** Deep link into a section of the new pages; falls back to the page itself. */
  videoSection: (id: string) => (NEW_SERVICE_PAGES ? `/video-production#${id}` : "/influencer-ugc"),
  metaSection: (id: string) => (NEW_SERVICE_PAGES ? `/meta-ads#${id}` : "/performance-marketing"),
};

/** Label for the primary call to action while the ₹99 booking is switched off. */
export const FREE_CTA_LABEL = "Get My Free Video Strategy";
