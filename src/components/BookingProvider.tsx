import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { track } from "@/lib/track";
import type { Coupon } from "@/lib/coupon";
import { NEW_SERVICE_PAGES } from "@/config/launch";

export type BookingServiceId = "ugc" | "studio" | "influencer" | "meta" | "combo" | "unsure";

export interface OpenBookingOptions {
  /** Pre-select a service in question 1 (the visitor can still change it). */
  service?: BookingServiceId;
  /** Analytics: which CTA opened the questionnaire. */
  source?: string;
  /** Plan and coupon picked in the offer box – saved with the booking. */
  plan?: string;
  coupon?: Coupon;
}

interface BookingContextType {
  isOpen: boolean;
  options: OpenBookingOptions;
  openBooking: (opts?: OpenBookingOptions | React.SyntheticEvent) => void;
  closeBooking: () => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);
const OPEN_EVENT = "hc:open-booking";

/** While the ₹99 booking is switched off: go to the free strategy form on the homepage (previous behaviour). */
function goToFreeStrategyForm() {
  const el = document.getElementById("audit-form");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  // Client-side navigation (React Router listens to popstate); the page then scrolls to the hash.
  window.history.pushState({}, "", "/#audit-form");
  window.dispatchEvent(new PopStateEvent("popstate"));
}

/**
 * Open the ₹99 strategy-session questionnaire from anywhere – including plain functions
 * outside React (CMS link handler, legacy components).
 */
export function requestBooking(opts: OpenBookingOptions = {}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<OpenBookingOptions>(OPEN_EVENT, { detail: opts }));
}

const isOptions = (o: unknown): o is OpenBookingOptions =>
  !!o && typeof o === "object" && !("nativeEvent" in (o as object)) && !("preventDefault" in (o as object));

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<OpenBookingOptions>({});

  const openBooking = useCallback((opts?: OpenBookingOptions | React.SyntheticEvent) => {
    const o = isOptions(opts) ? opts : {};
    if (!NEW_SERVICE_PAGES) {
      track("CTA_Click", { cta_location: o.source || "booking", cta_type: "free_strategy_form", page_path: window.location.pathname });
      goToFreeStrategyForm();
      return;
    }
    track("CTA_Click", { cta_location: o.source || "booking", cta_type: "strategy_session", service: o.service, page_path: window.location.pathname });
    setOptions(o);
    setIsOpen(true);
  }, []);
  const closeBooking = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    const onOpen = (e: Event) => openBooking((e as CustomEvent<OpenBookingOptions>).detail || {});
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, [openBooking]);

  return <BookingContext.Provider value={{ isOpen, options, openBooking, closeBooking }}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (context === undefined) {
    throw new Error("useBooking must be used within a BookingProvider");
  }
  return context;
}
