import { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2 } from "lucide-react";
import { BookSessionButton } from "@/components/site/primitives";
import type { ServicePageData } from "@/data/servicePages";
import { monthlyOffer, percentOff } from "@/lib/monthlyOffer";
import { track, whatsappUrl } from "@/lib/track";
import { cn } from "@/lib/utils";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** The box that stays on screen: key points, price, days left in this month's offer and the booking button. */
export default function OfferCard({ page }: { page: ServicePageData }) {
  const [planId, setPlanId] = useState(page.plans[0].id);
  const [offer, setOffer] = useState(() => monthlyOffer());
  const plan = page.plans.find((p) => p.id === planId) || page.plans[0];

  // Keeps the day count right if the page is left open past midnight.
  useEffect(() => {
    const t = window.setInterval(() => setOffer(monthlyOffer()), 60_000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div id="offer" className="scroll-mt-28 rounded-3xl border border-border bg-white p-5 shadow-[0_24px_60px_-36px_rgba(9,9,11,0.4)] md:p-6">
      <ul className="space-y-2.5">
        {page.cardPoints.map((p) => (
          <li key={p} className="flex gap-2.5 text-sm font-semibold leading-snug text-foreground">
            <CheckCircle2 className="mt-px h-4 w-4 shrink-0 text-primary" /> {p}
          </li>
        ))}
      </ul>

      <div className="mt-5 border-t border-border pt-5">
        {page.plans.length > 1 && (
          <div role="group" aria-label="Choose a plan" className="mb-4 flex gap-1 rounded-xl bg-secondary p-1">
            {page.plans.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={p.id === plan.id}
                onClick={() => setPlanId(p.id)}
                className={cn("min-h-[44px] flex-1 rounded-lg px-1.5 text-xs font-bold leading-tight transition-colors", p.id === plan.id ? "bg-white text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}
              >
                {p.label}
              </button>
            ))}
          </div>
        )}

        <div aria-live="polite">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-display text-[1.75rem] font-extrabold leading-none tracking-tight text-foreground">{plan.price ? inr(plan.price) : "Price on request"}</span>
            {plan.per && <span className="text-sm font-semibold text-muted-foreground">{plan.per}</span>}
          </div>
          {plan.price && plan.was && (
            <>
              <p className="mt-2 text-sm">
                <span className="text-muted-foreground">
                  <span className="sr-only">Regular price </span>
                  <s>{inr(plan.was)}</s>
                </span>{" "}
                <span className="font-bold text-emerald-700">({percentOff(plan.price, plan.was)}% OFF)</span>
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <CalendarDays className="h-4 w-4 text-red-600" /> {offer.month} offer ends <span className="font-bold text-red-600">{offer.label}</span>
              </p>
            </>
          )}
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{plan.note}</p>
        </div>

        <BookSessionButton source={`offer_${page.slug}_${plan.id}`} service={plan.service} label="Book a Call" className="mt-4 w-full" />
        <a
          href={whatsappUrl(`Hi HastagCreator, I want to know more about ${page.name} (${plan.label}).`)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("WhatsApp_Click", { cta_location: `offer_${page.slug}` })}
          className="mt-2 flex min-h-[44px] items-center justify-center rounded-full text-sm font-bold text-foreground underline-offset-4 hover:underline"
        >
          Ask on WhatsApp
        </a>
        <p className="text-center text-xs text-muted-foreground">₹99 only books your call. It is not the service price.</p>
      </div>
    </div>
  );
}
