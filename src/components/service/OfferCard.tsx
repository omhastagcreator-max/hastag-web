import { useEffect, useId, useState, type FormEvent } from "react";
import { CheckCircle2, X } from "lucide-react";
import { BookSessionButton } from "@/components/site/primitives";
import { getPlan, type ServicePageData } from "@/data/servicePages";
import { checkCoupon, couponLabel, couponPrice, type Coupon } from "@/lib/coupon";
import { monthlyOffer } from "@/lib/monthlyOffer";
import { cn } from "@/lib/utils";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function CouponField({ coupon, onChange }: { coupon: Coupon | null; onChange: (c: Coupon | null) => void }) {
  const id = useId();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const apply = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!code.trim()) return setError("Enter a coupon code.");
    setBusy(true);
    setError("");
    try {
      onChange(await checkCoupon(code));
      setCode("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (coupon)
    return (
      <div role="status" className="mt-3 flex min-h-[44px] items-center justify-between gap-2 rounded-xl bg-emerald-50 pl-3.5 pr-1 text-sm font-bold text-emerald-800">
        <span className="min-w-0 break-words">
          {coupon.code} applied, {couponLabel(coupon)}
        </span>
        <button type="button" onClick={() => onChange(null)} aria-label="Remove coupon" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-emerald-100">
          <X className="h-4 w-4" />
        </button>
      </div>
    );

  return (
    <form onSubmit={apply} className="mt-3" noValidate>
      <div className={cn("flex rounded-xl border bg-white focus-within:border-primary", error ? "border-red-500" : "border-border")}>
        <label htmlFor={id} className="sr-only">
          Coupon code
        </label>
        <input
          id={id}
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setError("");
          }}
          placeholder="Coupon code"
          maxLength={30}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-11 min-w-0 flex-1 rounded-xl bg-transparent px-3.5 text-base font-semibold outline-none placeholder:font-medium placeholder:text-muted-foreground md:text-sm"
        />
        <button type="submit" disabled={busy} className="h-11 shrink-0 px-4 text-sm font-bold text-primary disabled:opacity-60">
          {busy ? "Checking" : "Apply"}
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}

/** The box that stays on screen: key points, this page's own services with prices, then the booking button. */
export default function OfferCard({ page }: { page: ServicePageData }) {
  const [planId, setPlanId] = useState(page.planIds[0]);
  const [offer, setOffer] = useState(() => monthlyOffer());
  const plan = getPlan(planId);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const finalPrice = plan.price && couponPrice(plan.price, coupon);
  const saved = plan.price ? (plan.was || plan.price) - (finalPrice || 0) : 0;

  // Keeps the day count right if the page is left open past midnight.
  useEffect(() => {
    const t = window.setInterval(() => setOffer(monthlyOffer()), 60_000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div id="offer" className="scroll-mt-28 rounded-3xl border border-border bg-white p-5 shadow-[0_24px_60px_-36px_rgba(9,9,11,0.4)] md:p-6">
      <ul className="space-y-2">
        {page.cardPoints.map((p) => (
          <li key={p} className="flex gap-2.5 text-sm font-medium leading-snug text-foreground">
            <CheckCircle2 className="mt-px h-4 w-4 shrink-0 text-primary" /> {p}
          </li>
        ))}
      </ul>

      <fieldset className="mt-4 min-w-0 border-t border-border pt-4">
        <legend className="sr-only">Choose a service</legend>
        <div className="space-y-2">
          {page.planIds.map(getPlan).map((p) => (
            <label
              key={p.id}
              className={cn(
                "flex min-h-[46px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-1.5 transition-colors focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2",
                p.id === planId ? "border-primary bg-primary/[0.06]" : "border-border hover:border-foreground/30",
              )}
            >
              <input type="radio" name={`plan-${page.slug}`} value={p.id} checked={p.id === planId} onChange={() => setPlanId(p.id)} className="h-4 w-4 shrink-0 accent-primary outline-none" />
              <span className="min-w-0 flex-1 text-sm font-bold leading-tight text-foreground">{p.label}</span>
              <span className="shrink-0 text-right font-display text-base font-extrabold leading-tight text-foreground">
                {p.price && coupon && <s className="block font-body text-xs font-medium text-muted-foreground">{inr(p.price)}</s>}
                {p.price ? inr(couponPrice(p.price, coupon)) : <span className="font-body text-sm font-semibold text-muted-foreground">Price on request</span>}
                {p.per && <span className="block font-body text-xs font-medium text-muted-foreground">{p.per}</span>}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div aria-live="polite" className="mt-3 space-y-1.5 empty:hidden">
        {saved > 0 && (
          <p className="text-sm font-semibold text-emerald-700">
            You save {inr(saved)}. {plan.was && <span className="text-red-600">Offer ends {offer.label}.</span>}
          </p>
        )}
        {coupon && !plan.price && <p className="text-sm font-semibold text-emerald-700">We will use your coupon in the price we send you.</p>}
        {plan.note && <p className="text-sm leading-snug text-muted-foreground">{plan.note}</p>}
      </div>

      <CouponField coupon={coupon} onChange={setCoupon} />

      <BookSessionButton source={`offer_${page.slug}_${plan.id}`} service={plan.service} plan={plan.label} coupon={coupon || undefined} label="Book a Call for ₹99" className="mt-3 w-full" />
    </div>
  );
}
