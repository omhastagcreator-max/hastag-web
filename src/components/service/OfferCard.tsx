import { useEffect, useState } from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, CheckCircle2 } from "lucide-react";
import { BookSessionButton } from "@/components/site/primitives";
import { Select, SelectContent, SelectGroup, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PLAN_GROUPS, getPlan, type ServicePageData } from "@/data/servicePages";
import { monthlyOffer, percentOff } from "@/lib/monthlyOffer";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** The box that stays on screen: key points, one dropdown with every service, the price and the booking button. */
export default function OfferCard({ page }: { page: ServicePageData }) {
  const [planId, setPlanId] = useState(page.defaultPlan);
  const [offer, setOffer] = useState(() => monthlyOffer());
  const plan = getPlan(planId);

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
        <Select value={planId} onValueChange={setPlanId}>
          <SelectTrigger aria-label="Choose a service or package" className="h-12 rounded-xl bg-white px-4 text-[15px] font-bold text-foreground">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" className="max-h-[min(24rem,var(--radix-select-content-available-height))] w-[var(--radix-select-trigger-width)] rounded-xl bg-white">
            {PLAN_GROUPS.map((g) => (
              <SelectGroup key={g.name}>
                <SelectLabel className="px-3 pb-1 pt-3 text-xs font-semibold text-muted-foreground">{g.name}</SelectLabel>
                {g.plans.map((p) => (
                  <SelectPrimitive.Item
                    key={p.id}
                    value={p.id}
                    className="flex min-h-[44px] cursor-pointer select-none items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-foreground outline-none data-[highlighted]:bg-primary/[0.08] data-[state=checked]:text-primary"
                  >
                    <span className="flex items-center gap-1.5">
                      <SelectPrimitive.ItemText>{p.label}</SelectPrimitive.ItemText>
                      <SelectPrimitive.ItemIndicator>
                        <Check className="h-4 w-4" />
                      </SelectPrimitive.ItemIndicator>
                    </span>
                    {p.price && <span className="shrink-0 text-muted-foreground">{inr(p.price)}</span>}
                  </SelectPrimitive.Item>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>

        <div aria-live="polite" className="mt-5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-display text-[1.75rem] font-extrabold leading-none tracking-tight text-foreground">{plan.price ? inr(plan.price) : "Price on request"}</span>
            {plan.per && <span className="text-sm font-semibold text-muted-foreground">{plan.per}</span>}
          </div>
          {plan.price && plan.was && (
            <p className="mt-2 text-sm font-semibold">
              <span className="font-normal text-muted-foreground">
                <span className="sr-only">Regular price </span>
                <s>{inr(plan.was)}</s>
              </span>{" "}
              <span className="text-emerald-700">{percentOff(plan.price, plan.was)}% OFF</span>, <span className="text-red-600">ends {offer.label}</span>
            </p>
          )}
          {plan.note && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{plan.note}</p>}
        </div>

        <BookSessionButton source={`offer_${page.slug}_${plan.id}`} service={plan.service} label="Book a Call" className="mt-5 w-full" />
      </div>
    </div>
  );
}
