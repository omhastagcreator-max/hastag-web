/**
 * Lightweight conversion tracking.
 *
 * Sits on top of the tags already loaded in index.html (GTM-PM54PW4Q, GA4 G-43JP49XNKL,
 * Meta Pixel 1108835877887185) and never initialises or reconfigures them. Every call is
 * guarded, so if a tag is blocked or not loaded the site keeps working.
 *
 * Each event is pushed to the GTM dataLayer, sent to GA4 and sent to the Meta Pixel as a
 * custom event. A few events also fire the matching *standard* Meta / GA4 event so ad
 * delivery can optimise on them (see STANDARD below).
 */

export type TrackEvent =
  // existing
  | "CTA_Click"
  | "Form_Start"
  | "Form_Submit"
  | "WhatsApp_Click"
  // service pages
  | "Video_Service_Page_View"
  | "Meta_Ads_Page_View"
  | "Video_Portfolio_Interaction"
  // ₹99 strategy-session funnel
  | "Questionnaire_Started"
  | "Service_Selected"
  | "Questionnaire_Completed"
  | "Booking_Initiated"
  | "Payment_Successful";

type Params = Record<string, string | number | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

/** Standard Meta Pixel events fired alongside the custom one. */
const STANDARD_META: Partial<Record<TrackEvent, string>> = {
  Form_Submit: "Lead",
  WhatsApp_Click: "Contact",
  Questionnaire_Completed: "Lead",
  Booking_Initiated: "InitiateCheckout",
  Payment_Successful: "Purchase",
};

export function track(event: TrackEvent, params: Params = {}, opts: { eventId?: string } = {}) {
  if (typeof window === "undefined") return;
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""));

  try {
    // GTM: custom event for triggers
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...clean, ...(opts.eventId ? { event_id: opts.eventId } : {}) });
  } catch {
    /* noop */
  }

  try {
    // GA4 (gtag configured in index.html)
    window.gtag?.("event", event, clean);
    if (event === "Payment_Successful") {
      window.gtag?.("event", "purchase", {
        transaction_id: opts.eventId,
        value: Number(clean.value) || 99,
        currency: clean.currency || "INR",
        items: [{ item_name: "Strategy session reservation", price: Number(clean.value) || 99, quantity: 1 }],
      });
    }
    if (event === "Booking_Initiated") window.gtag?.("event", "begin_checkout", { value: 99, currency: "INR" });
  } catch {
    /* noop */
  }

  try {
    // Meta Pixel. eventID lets Meta de-duplicate against any server-side (CAPI) event later.
    const metaOpts = opts.eventId ? { eventID: opts.eventId } : undefined;
    window.fbq?.("trackCustom", event, clean, metaOpts);
    const std = STANDARD_META[event];
    if (std) window.fbq?.("track", std, clean, metaOpts);
  } catch {
    /* noop */
  }
}

/**
 * Fire an event at most once per `key` (per browser tab session, or forever with `persist`).
 * Used for conversion events that must never double-count (page views on re-render,
 * questionnaire start, payment success on refresh).
 */
const firedThisSession = new Set<string>();
export function trackOnce(key: string, event: TrackEvent, params: Params = {}, opts: { eventId?: string; persist?: boolean } = {}) {
  if (typeof window === "undefined") return;
  const storageKey = `hc:tracked:${key}`;
  if (firedThisSession.has(key)) return;
  try {
    const store = opts.persist ? window.localStorage : window.sessionStorage;
    if (store.getItem(storageKey)) return;
    store.setItem(storageKey, "1");
  } catch {
    /* storage blocked: fall back to in-memory guard */
  }
  firedThisSession.add(key);
  track(event, params, opts);
}

export const WHATSAPP_NUMBER = "918059957479";

export function whatsappUrl(text: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
