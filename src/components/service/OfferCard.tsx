import { useEffect, useState } from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { CheckCircle2 } from "lucide-react";
import { BookSessionButton } from "@/components/site/primitives";
import { Select, SelectContent, SelectGroup, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PLAN_GROUPS, SERVICE_PAGES, getPlan, type ServicePageData } from "@/data/servicePages";
import { monthlyOffer } from "@/lib/monthlyOffer";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** The box that stays on screen: pick a service, see its price, book a call. The points follow the picked service. */
export default function OfferCard({ page }: { page: ServicePageData }) {
  const [planId, setPlanId] = useState(page.defaultPlan);
  const [offer, setOffer] = useState(() => monthlyOffer());
  const plan = getPlan(planId);
  const points = SERVICE_PAGES.find((s) => s.slug === plan.page)?.cardPoints || [];

  // Keeps the day count right if the page is left open past midnight.
  useEffect(() => {
    const t = window.setInterval(() => setOffer(monthlyOffer()), 60_000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div id="offer" className="scroll-mt-28 rounded-3xl border border-border bg-white p-5 shadow-[0_24px_60px_-36px_rgba(9,9,11,0.4)] md:p-6">
      <p id="offer-label" className="text-sm font-semibold text-muted-foreground">
        Choose a service
      </p>
      <Select value={planId} onValueChange={setPlanId}>
        <SelectTrigger aria-labelledby="offer-label" className="mt-2 h-12 rounded-xl border-foreground/25 bg-white px-4 text-base font-bold text-foreground">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" className="max-h-[var(--radix-select-content-available-height)] w-[var(--radix-select-trigger-width)] rounded-xl bg-white">
          {PLAN_GROUPS.map((g) => (
            <SelectGroup key={g.name}>
              <SelectLabel className="px-3 pb-0.5 pt-2.5 text-xs font-semibold text-muted-foreground">{g.name}</SelectLabel>
              {g.plans.map((p) => (
                <SelectPrimitive.Item
                  key={p.id}
                  value={p.id}
                  className="flex min-h-[40px] cursor-pointer select-none items-center justify-between gap-3 rounded-lg px-3 text-sm font-semibold text-foreground outline-none data-[highlighted]:bg-primary/[0.08] data-[state=checked]:text-primary"
                >
                  <SelectPrimitive.ItemText>{p.label}</SelectPrimitive.ItemText>
                  <span className="shrink-0 font-medium text-muted-foreground">{p.price ? `${inr(p.price)}${p.per === "/month" ? "/mo" : ""}` : "Ask us"}</span>
                </SelectPrimitive.Item>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>

      <div aria-live="polite" className="mt-5">
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-display text-[2rem] font-extrabold leading-none tracking-tight text-foreground">{plan.price ? inr(plan.price) : "Price on request"}</span>
          {plan.per && <span className="text-sm font-semibold text-muted-foreground">{plan.per}</span>}
        </p>
        {plan.price && plan.was && (
          <p className="mt-2.5 text-sm font-semibold text-emerald-700">
            You save {inr(plan.was - plan.price)}. <span className="text-red-600">Offer ends {offer.label}.</span>
          </p>
        )}
        {plan.note && <p className="mt-2 text-sm leading-snug text-muted-foreground">{plan.note}</p>}
      </div>

      <BookSessionButton source={`offer_${page.slug}_${plan.id}`} service={plan.service} label="Book a Call for ₹99" className="mt-5 w-full" />

      {points.length > 0 && (
        <ul className="mt-5 space-y-2.5 border-t border-border pt-5">
          {points.map((p) => (
            <li key={p} className="flex gap-2.5 text-sm font-medium leading-snug text-foreground">
              <CheckCircle2 className="mt-px h-4 w-4 shrink-0 text-primary" /> {p}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
