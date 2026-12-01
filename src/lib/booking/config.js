// @ts-check
/**
 * Strategy-session questionnaire – single source of truth.
 * Imported by the browser (questionnaire UI) AND by the server (backend/booking.js) so the
 * server only accepts answers that exist here. Plain JS so Node can import it without a build.
 */

export const BOOKING_AMOUNT_PAISE = 9900; // ₹99 reservation fee
export const BOOKING_CURRENCY = "INR";

/** @typedef {{ id: string, label: string, hint?: string }} Option */

/** @type {Option[]} */
export const SERVICES = [
  { id: "ugc", label: "Home Style UGC Videos", hint: "Real people, real homes, real reviews" },
  { id: "studio", label: "Studio Shoot Videos", hint: "Premium product videos" },
  { id: "influencer", label: "Influencer Videos", hint: "Creator-led reels" },
  { id: "meta", label: "Meta Ads Management", hint: "Facebook & Instagram ads" },
  { id: "combo", label: "Video Production + Meta Ads", hint: "Content and ads, one team" },
  { id: "unsure", label: "Not Sure – Need Guidance", hint: "We'll recommend the right mix" },
];

/** @type {Option[]} */
export const BUSINESS_TYPES = [
  { id: "d2c", label: "D2C Brand" },
  { id: "ecommerce", label: "E-commerce Store" },
  { id: "shopify", label: "Shopify Store" },
  { id: "local", label: "Local Business" },
  { id: "service", label: "Service-Based Business" },
  { id: "other", label: "Other" },
];

/** @type {Option[]} */
export const STAGES = [
  { id: "starting", label: "Just Starting" },
  { id: "under-1l", label: "Under ₹1 Lakh monthly revenue" },
  { id: "1-5l", label: "₹1–5 Lakh monthly revenue" },
  { id: "5-20l", label: "₹5–20 Lakh monthly revenue" },
  { id: "20-50l", label: "₹20–50 Lakh monthly revenue" },
  { id: "50l-plus", label: "Above ₹50 Lakh monthly revenue" },
];

/** @type {Option[]} */
export const VIDEO_BUDGETS = [
  { id: "under-10k", label: "Under ₹10,000" },
  { id: "10-25k", label: "₹10,000 – ₹25,000" },
  { id: "25-50k", label: "₹25,000 – ₹50,000" },
  { id: "50k-1l", label: "₹50,000 – ₹1 Lakh" },
  { id: "1l-plus", label: "Above ₹1 Lakh" },
];

/** @type {Option[]} */
export const AD_SPENDS = [
  { id: "under-25k", label: "Under ₹25,000 monthly ad spend" },
  { id: "25-50k", label: "₹25,000 – ₹50,000 monthly" },
  { id: "50k-1l", label: "₹50,000 – ₹1 Lakh monthly" },
  { id: "1-5l", label: "₹1 – 5 Lakh monthly" },
  { id: "5l-plus", label: "₹5 Lakh+ monthly" },
];

/** @type {Record<"video" | "meta" | "combo", Option[]>} */
export const CHALLENGES = {
  video: [
    { id: "regular-creatives", label: "Need regular video creatives" },
    { id: "product-demos", label: "Need product demonstration videos" },
    { id: "ugc-creators", label: "Need UGC creators" },
    { id: "influencer-collabs", label: "Need influencer collaborations" },
    { id: "performance-creatives", label: "Need performance-focused ad creatives" },
  ],
  meta: [
    { id: "low-roas", label: "Low ROAS" },
    { id: "high-cpa", label: "High CPA" },
    { id: "scaling", label: "Scaling campaigns" },
    { id: "poor-conversion", label: "Poor conversion rates" },
    { id: "starting-meta", label: "Starting Meta Ads" },
    { id: "full-management", label: "Complete account management" },
  ],
  combo: [
    { id: "content-and-ads", label: "Need both content and advertising strategy" },
    { id: "improve-ads", label: "Need to improve existing advertising performance" },
    { id: "full-acquisition", label: "Need a complete customer acquisition solution" },
  ],
};

/**
 * Which branch of conditional questions a service uses.
 * "Not sure" gets the combined branch so we learn both budgets and can recommend the right mix.
 * @param {string} service
 * @returns {"video" | "meta" | "combo"}
 */
export function serviceTrack(service) {
  if (service === "meta") return "meta";
  if (service === "combo" || service === "unsure") return "combo";
  return "video";
}

/**
 * @param {string} service
 * @returns {{ videoBudget: boolean, adSpend: boolean }}
 */
export function budgetQuestions(service) {
  const t = serviceTrack(service);
  return { videoBudget: t !== "meta", adSpend: t !== "video" };
}

/** @param {Option[]} list @param {string} id */
export const labelOf = (list, id) => list.find((o) => o.id === id)?.label || "";

export const isValidEmail = (/** @type {string} */ v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim());

/** Digits only; a 10-digit Indian mobile gets the 91 country code. Returns "" when invalid. */
export function normalizePhone(/** @type {string} */ v) {
  let d = String(v || "").replace(/\D/g, "");
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  if (d.length === 10) d = "91" + d;
  if (d.length < 11 || d.length > 15) return "";
  if (d.startsWith("91") && d.length === 12 && !/^91[6-9]/.test(d)) return "";
  return d;
}

/** Website (example.com, https://…) or Instagram (@handle, instagram.com/handle). */
export function isValidPresence(/** @type {string} */ v) {
  const s = String(v || "").trim();
  if (/^@[\w.]{2,30}$/.test(s)) return true;
  return /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(s);
}

/**
 * Validate a full submission. Returns a list of problems (empty = valid).
 * @param {any} a answers
 * @param {any} c contact
 */
export function validateSubmission(a, c) {
  const errors = [];
  a = a || {};
  c = c || {};
  if (!SERVICES.some((o) => o.id === a.service)) errors.push("service");
  if (!BUSINESS_TYPES.some((o) => o.id === a.businessType)) errors.push("businessType");
  if (!STAGES.some((o) => o.id === a.stage)) errors.push("stage");
  const b = budgetQuestions(a.service);
  if (b.videoBudget && !VIDEO_BUDGETS.some((o) => o.id === a.videoBudget)) errors.push("videoBudget");
  if (b.adSpend && !AD_SPENDS.some((o) => o.id === a.adSpend)) errors.push("adSpend");
  const challenges = CHALLENGES[serviceTrack(a.service)] || [];
  if (!challenges.some((o) => o.id === a.challenge)) errors.push("challenge");
  const str = (/** @type {any} */ v, min = 2, max = 120) => typeof v === "string" && v.trim().length >= min && v.trim().length <= max;
  if (!str(c.name)) errors.push("name");
  if (!str(c.business)) errors.push("business");
  if (!isValidEmail(c.email) || String(c.email).length > 160) errors.push("email");
  if (!normalizePhone(c.whatsapp)) errors.push("whatsapp");
  if (!isValidPresence(c.presence) || String(c.presence).length > 200) errors.push("presence");
  return errors;
}

/**
 * Human-readable summary rows (used on the summary screen, in Razorpay notes and notifications).
 * @param {any} a
 */
export function summarize(a) {
  const t = serviceTrack(a.service);
  const rows = [
    ["Service", labelOf(SERVICES, a.service)],
    ["Business", labelOf(BUSINESS_TYPES, a.businessType)],
    ["Stage", labelOf(STAGES, a.stage)],
  ];
  if (t !== "meta") rows.push(["Video budget", labelOf(VIDEO_BUDGETS, a.videoBudget)]);
  if (t !== "video") rows.push(["Monthly ad spend", labelOf(AD_SPENDS, a.adSpend)]);
  rows.push(["Main requirement", labelOf(CHALLENGES[t], a.challenge)]);
  return rows;
}
