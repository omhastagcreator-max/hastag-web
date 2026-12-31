import { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, CalendarCheck, CheckCircle2 } from "lucide-react";
import { requestBooking, type BookingServiceId } from "@/components/BookingProvider";
import { smoothScrollToElement } from "@/components/AuditCTA";
import { track, trackOnce, type TrackEvent } from "@/lib/track";
import type { Coupon } from "@/lib/coupon";
import { useIsPreview } from "@/cms/ChromeContext";
import { cn } from "@/lib/utils";
import { FREE_CTA_LABEL, NEW_SERVICE_PAGES } from "@/config/launch";

export const BOOK_CTA_FULL = "Book Your Strategy Session – Reserve Your Slot for ₹99";
export const BOOK_CTA = "Book Your Strategy Session";

// ---------------------------------------------------------------------------
// layout
// ---------------------------------------------------------------------------
type Tone = "light" | "soft" | "dark" | "brand";
const toneClass: Record<Tone, string> = {
  light: "bg-background text-foreground",
  soft: "bg-secondary/60 text-foreground",
  dark: "bg-charcoal text-white",
  brand: "bg-primary text-white",
};

export function Section({ id, tone = "light", className = "", children }: { id?: string; tone?: Tone; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={cn("relative scroll-mt-24 py-16 md:py-24", toneClass[tone], className)}>
      <div className="container-main">{children}</div>
    </section>
  );
}

export function Eyebrow({ children, tone = "light" }: { children: React.ReactNode; tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em]",
        tone === "dark" || tone === "brand" ? "bg-white/10 text-white/80 ring-1 ring-white/15" : "bg-primary/[0.07] text-primary ring-1 ring-primary/15",
      )}
    >
      {children}
    </span>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  intro,
  align = "center",
  tone = "light",
  className = "",
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  intro?: React.ReactNode;
  align?: "center" | "left";
  tone?: Tone;
  className?: string;
}) {
  const dark = tone === "dark" || tone === "brand";
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45 }}
      className={cn("mb-10 md:mb-14", align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl", className)}
    >
      {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
      <h2 className={cn("mt-4 text-balance font-display text-3xl font-extrabold leading-[1.1] tracking-tight md:text-[2.75rem]", dark ? "text-white" : "text-foreground")}>{title}</h2>
      {intro && <p className={cn("mt-4 text-base leading-relaxed md:text-lg", dark ? "text-white/70" : "text-muted-foreground")}>{intro}</p>}
    </motion.div>
  );
}

/** Fades content in once when it scrolls into view. */
export function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.45, delay }} className={className}>
      {children}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// buttons – one consistent set for the whole site
// ---------------------------------------------------------------------------
type BtnVariant = "primary" | "white" | "outline" | "outline-light" | "dark";
const btnBase =
  "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-6 py-3 text-center text-sm font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 md:px-7 md:text-[15px]";
const btnVariant: Record<BtnVariant, string> = {
  primary: "bg-primary text-primary-foreground shadow-[0_12px_28px_-12px_rgba(0,51,255,0.75)] hover:-translate-y-0.5 hover:bg-primary-hover",
  white: "bg-white text-primary shadow-[0_12px_28px_-12px_rgba(0,0,0,0.45)] hover:-translate-y-0.5",
  outline: "border border-foreground/15 bg-white text-foreground hover:border-foreground/40",
  "outline-light": "border border-white/25 text-white hover:bg-white/10",
  dark: "bg-foreground text-background hover:-translate-y-0.5",
};
export const buttonClass = (v: BtnVariant = "primary", className = "") => cn(btnBase, btnVariant[v], className);

/** Opens the ₹99 strategy-session questionnaire. */
export function BookSessionButton({
  source,
  service,
  plan,
  coupon,
  variant = "primary",
  label = BOOK_CTA,
  className = "",
  showPrice = true,
}: {
  source: string;
  service?: BookingServiceId;
  plan?: string;
  coupon?: Coupon;
  variant?: BtnVariant;
  label?: string;
  className?: string;
  showPrice?: boolean;
}) {
  // While the ₹99 booking is switched off every booking button is the free-strategy CTA.
  if (!NEW_SERVICE_PAGES) {
    label = FREE_CTA_LABEL;
    showPrice = false;
  }
  return (
    <button type="button" onClick={() => requestBooking({ source, service, plan, coupon })} className={buttonClass(variant, cn("group", className))} data-cta="book-session" data-cta-location={source}>
      <CalendarCheck className="h-4 w-4 shrink-0" />
      <span>
        {label}
        {showPrice && !label.includes("₹99") && <span className="opacity-80"> · ₹99</span>}
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

/** Internal link (or #anchor on the same page) styled as a button. */
export function LinkButton({ to, children, variant = "outline", source, className = "" }: { to: string; children: React.ReactNode; variant?: BtnVariant; source?: string; className?: string }) {
  const onClick = (e: React.MouseEvent) => {
    if (source) track("CTA_Click", { cta_location: source, cta_label: String(typeof children === "string" ? children : to) });
    if (to.startsWith("#")) {
      const el = document.getElementById(to.slice(1));
      if (el) {
        e.preventDefault();
        smoothScrollToElement(el);
      }
    }
  };
  if (to.startsWith("#"))
    return (
      <a href={to} onClick={onClick} className={buttonClass(variant, className)}>
        {children}
      </a>
    );
  return (
    <Link to={to} onClick={(e) => { onClick(e); if (!to.includes("#")) window.scrollTo(0, 0); }} className={buttonClass(variant, className)}>
      {children}
    </Link>
  );
}

// ---------------------------------------------------------------------------
// final CTA band (used at the bottom of every page)
// ---------------------------------------------------------------------------
export function FinalBookingCTA({
  title,
  text,
  source,
  service,
  id = "book",
}: {
  title: React.ReactNode;
  text?: React.ReactNode;
  source: string;
  service?: BookingServiceId;
  id?: string;
}) {
  return (
    <section id={id} className="scroll-mt-24 bg-background py-16 md:py-24">
      <div className="container-main">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-12 text-white md:px-14 md:py-16">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="text-balance font-display text-3xl font-extrabold leading-[1.08] tracking-tight md:text-5xl">{title}</h2>
              {text && <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 md:text-lg">{text}</p>}
            </div>
            <div className="rounded-3xl bg-white p-6 text-foreground shadow-2xl md:p-7">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">1-on-1 strategy session</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {["Review of your brand, ads and content", "Clear plan: formats, channels and budget", "Reserved slot with a strategist"].map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {t}
                  </li>
                ))}
              </ul>
              <BookSessionButton source={source} service={service} className="mt-6 w-full" label="Book Your Strategy Session" />
              <p className="mt-3 text-center text-xs text-muted-foreground">Reserve your slot for ₹99 · a reservation fee, not a service price</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Fire a page-view conversion event once per page load (skipped inside the editor preview). */
export function usePageViewEvent(event: TrackEvent, page: string) {
  const preview = useIsPreview();
  useEffect(() => {
    if (preview) return;
    trackOnce(`pv-${page}-${performance.timeOrigin}`, event, { page_path: window.location.pathname });
  }, [event, page, preview]);
}

/** Small marker card (icon + title + text) used in grids. */
export function FeatureCard({ icon: Icon, title, children, tone = "light", className = "" }: { icon: React.ElementType; title: React.ReactNode; children?: React.ReactNode; tone?: "light" | "dark"; className?: string }) {
  return (
    <div
      className={cn(
        "h-full rounded-3xl p-6 transition-colors md:p-7",
        tone === "dark" ? "bg-white/[0.05] ring-1 ring-white/10 hover:bg-white/[0.08]" : "border border-border bg-white hover:border-primary/30",
        className,
      )}
    >
      <span className={cn("flex h-11 w-11 items-center justify-center rounded-2xl", tone === "dark" ? "bg-white/10 text-[#8fa3ff]" : "bg-primary/[0.08] text-primary")}>
        <Icon className="h-5 w-5" />
      </span>
      <h3 className={cn("mt-5 font-display text-lg font-bold leading-snug", tone === "dark" ? "text-white" : "text-foreground")}>{title}</h3>
      {children && <div className={cn("mt-2 text-sm leading-relaxed", tone === "dark" ? "text-white/65" : "text-muted-foreground")}>{children}</div>}
    </div>
  );
}
