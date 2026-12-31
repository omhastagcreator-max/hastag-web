import { couponLabel, type Coupon } from "@/lib/coupon";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRazorpay } from "react-razorpay";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  Compass,
  Loader2,
  Lock,
  Megaphone,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  AD_SPENDS,
  BOOKING_AMOUNT_PAISE,
  BUSINESS_TYPES,
  CHALLENGES,
  SERVICES,
  STAGES,
  VIDEO_BUDGETS,
  budgetQuestions,
  isValidEmail,
  isValidPresence,
  normalizePhone,
  serviceTrack,
  summarize,
} from "@/lib/booking/config.js";
import type { BookingServiceId } from "@/components/BookingProvider";
import { track, trackOnce, whatsappUrl } from "@/lib/track";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// types & persistence
// ---------------------------------------------------------------------------
type StepId = "service" | "businessType" | "stage" | "videoBudget" | "adSpend" | "challenge" | "contact" | "summary";
interface Answers {
  service?: string;
  businessType?: string;
  stage?: string;
  videoBudget?: string;
  adSpend?: string;
  challenge?: string;
}
interface Contact {
  name: string;
  business: string;
  email: string;
  whatsapp: string;
  presence: string;
}
interface Saved {
  key: string;
  answers: Answers;
  contact: Contact;
  step: StepId;
}
type PayState =
  | { s: "idle"; note?: string }
  | { s: "creating" }
  | { s: "checkout" }
  | { s: "verifying" }
  | { s: "unconfirmed"; bookingId: string }
  | { s: "paid"; reference: string; bookingId: string }
  | { s: "already"; reference: string }
  | { s: "unavailable" }
  | { s: "error"; message: string };

const STORAGE = "hc:strategy-session:v1";
const CALENDLY_URL = "https://calendly.com/domsco-tech/30min";
const emptyContact: Contact = { name: "", business: "", email: "", whatsapp: "", presence: "" };
const newKey = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`);

function load(): Saved {
  try {
    const raw = sessionStorage.getItem(STORAGE);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return { key: newKey(), answers: {}, contact: emptyContact, step: "service" };
}

const SERVICE_ICONS: Record<string, typeof Smartphone> = {
  ugc: Smartphone,
  studio: Camera,
  influencer: Megaphone,
  meta: TrendingUp,
  combo: Sparkles,
  unsure: Compass,
};

// ---------------------------------------------------------------------------
// small UI pieces
// ---------------------------------------------------------------------------
function OptionList({
  options,
  value,
  onSelect,
  label,
  columns = 1,
  icons,
}: {
  options: { id: string; label: string; hint?: string }[];
  value?: string;
  onSelect: (id: string) => void;
  label: string;
  columns?: 1 | 2;
  icons?: Record<string, typeof Smartphone>;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const next = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!next) return;
    e.preventDefault();
    refs.current[(i + next + options.length) % options.length]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} className={cn("grid gap-2.5", columns === 2 && "sm:grid-cols-2")}>
      {options.map((o, i) => {
        const selected = value === o.id;
        const Icon = icons?.[o.id];
        return (
          <button
            key={o.id}
            ref={(el) => (refs.current[i] = el)}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected || (!value && i === 0) ? 0 : -1}
            onKeyDown={(e) => onKey(e, i)}
            onClick={() => onSelect(o.id)}
            className={cn(
              "group flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25",
              selected ? "border-primary bg-primary/[0.06] shadow-[0_8px_24px_-14px_rgba(0,51,255,0.6)]" : "border-border bg-white hover:border-primary/40",
            )}
          >
            {Icon && (
              <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition", selected ? "bg-primary text-white" : "bg-secondary text-primary")}>
                <Icon className="h-5 w-5" />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-bold leading-snug text-foreground">{o.label}</span>
              {o.hint && <span className="mt-0.5 block text-xs text-muted-foreground">{o.hint}</span>}
            </span>
            <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition", selected ? "border-primary bg-primary text-white" : "border-border")}>
              {selected && <Check className="h-3 w-3" strokeWidth={3} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Field({
  id,
  label,
  error,
  ...input
}: { id: string; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold text-foreground/80">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        className={cn(
          "h-12 w-full rounded-xl border bg-white px-4 text-[15px] outline-none transition placeholder:text-muted-foreground/60 focus:border-primary focus:ring-4 focus:ring-primary/15",
          error ? "border-destructive" : "border-border",
        )}
        {...input}
      />
      {error && (
        <p id={`${id}-err`} className="mt-1 text-xs font-semibold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// main component
// ---------------------------------------------------------------------------
/** Plan and coupon picked in the offer box, as summary rows. */
const pickedRows = (plan?: string, coupon?: Coupon) => [...(plan ? [["Package", plan]] : []), ...(coupon ? [["Coupon", `${coupon.code}, ${couponLabel(coupon)} on the package`]] : [])];

export default function StrategyQuestionnaire({
  initialService,
  source = "booking",
  plan,
  coupon,
  onClose,
}: {
  initialService?: BookingServiceId;
  source?: string;
  plan?: string;
  coupon?: Coupon;
  onClose?: () => void;
}) {
  const [saved, setSaved] = useState<Saved>(() => {
    const s = load();
    // A CTA for a specific service pre-selects it, unless the visitor is already part-way through.
    if (initialService && (s.step === "service" || !s.answers.service)) {
      if (serviceTrack(s.answers.service || "") !== serviceTrack(initialService)) delete s.answers.challenge;
      s.answers = { ...s.answers, service: initialService };
    }
    return s;
  });
  const { answers, contact, step, key } = saved;
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState<Partial<Record<keyof Contact, string>>>({});
  const [pay, setPay] = useState<PayState>({ s: "idle" });
  const { Razorpay } = useRazorpay();
  const advanceTimer = useRef<number>();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE, JSON.stringify(saved));
    } catch {
      /* ignore */
    }
  }, [saved]);

  useEffect(() => {
    trackOnce(`q-start-${key}`, "Questionnaire_Started", { source });
  }, [key, source]);

  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);

  const steps = useMemo<StepId[]>(() => {
    const b = budgetQuestions(answers.service || "");
    return ["service", "businessType", "stage", ...(b.videoBudget ? (["videoBudget"] as const) : []), ...(b.adSpend ? (["adSpend"] as const) : []), "challenge", "contact", "summary"];
  }, [answers.service]);
  const index = Math.max(0, steps.indexOf(step));
  const branch = serviceTrack(answers.service || "");

  const goTo = useCallback((s: StepId, d = 1) => {
    setDir(d);
    setSaved((prev) => ({ ...prev, step: s }));
    window.setTimeout(() => headingRef.current?.focus({ preventScroll: true }), 50);
  }, []);

  const contactErrors = (c: Contact) => {
    const e: Partial<Record<keyof Contact, string>> = {};
    if (c.name.trim().length < 2) e.name = "Please enter your full name";
    if (c.business.trim().length < 2) e.business = "Please enter your business name";
    if (!isValidEmail(c.email)) e.email = "Please enter a valid email";
    if (!normalizePhone(c.whatsapp)) e.whatsapp = "Please enter a valid WhatsApp number";
    if (!isValidPresence(c.presence)) e.presence = "Enter your website (yourbrand.com) or Instagram (@yourbrand)";
    return e;
  };

  const stepValid = (s: StepId) => {
    if (s === "contact") return Object.keys(contactErrors(contact)).length === 0;
    if (s === "summary") return true;
    return !!answers[s as keyof Answers];
  };

  const next = () => {
    if (step === "contact") {
      const e = contactErrors(contact);
      setErrors(e);
      if (Object.keys(e).length) return;
      trackOnce(`q-complete-${key}`, "Questionnaire_Completed", { source, service: answers.service, stage: answers.stage, business_type: answers.businessType });
    }
    if (!stepValid(step)) return;
    if (step === "service") trackOnce(`q-service-${key}-${answers.service}`, "Service_Selected", { service: answers.service, source });
    const n = steps[index + 1];
    if (n) goTo(n, 1);
  };
  const back = () => {
    const p = steps[index - 1];
    if (p) goTo(p, -1);
  };

  const select = (field: keyof Answers, id: string) => {
    setSaved((prev) => {
      const a = { ...prev.answers, [field]: id };
      // Changing the service changes the conditional questions – drop answers that no longer apply.
      if (field === "service" && serviceTrack(prev.answers.service || "") !== serviceTrack(id)) delete a.challenge;
      return { ...prev, answers: a };
    });
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => {
      if (field === "service") trackOnce(`q-service-${key}-${id}`, "Service_Selected", { service: id, source });
      setDir(1);
      setSaved((prev) => {
        const b = budgetQuestions(prev.answers.service || "");
        const list: StepId[] = ["service", "businessType", "stage", ...(b.videoBudget ? (["videoBudget"] as const) : []), ...(b.adSpend ? (["adSpend"] as const) : []), "challenge", "contact", "summary"];
        const n = list[list.indexOf(prev.step) + 1];
        return n ? { ...prev, step: n } : prev;
      });
    }, 280);
  };

  const setContact = (field: keyof Contact, v: string) => {
    setSaved((prev) => ({ ...prev, contact: { ...prev.contact, [field]: v } }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  // ---------------------------------------------------------------- payment
  const finishPaid = useCallback(
    (ref: string, bookingId: string, paymentId?: string) => {
      setPay({ s: "paid", reference: ref, bookingId });
      trackOnce(`paid-${bookingId}`, "Payment_Successful", { value: BOOKING_AMOUNT_PAISE / 100, currency: "INR", service: answers.service, source }, { eventId: paymentId || bookingId, persist: true });
      try {
        sessionStorage.removeItem(STORAGE);
      } catch {
        /* ignore */
      }
      // Optional e-mail notification (existing Web3Forms integration, only if configured)
      const k = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
      if (k) {
        const lines = [...summarize(answers), ...pickedRows(plan, coupon)].map(([a, b]) => `${a}: ${b}`).join("\n");
        fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            access_key: k,
            from_name: "HastagCreator Strategy Session",
            subject: `✅ Paid strategy session ${ref}: ${contact.business}`,
            name: contact.name,
            email: contact.email,
            phone: contact.whatsapp,
            message: `Reference: ${ref}\n\n${lines}\n\nBusiness: ${contact.business}\nWebsite/Instagram: ${contact.presence}`,
          }),
        }).catch(() => {});
      }
    },
    [answers, contact, source, plan, coupon],
  );

  const checkStatus = useCallback(
    async (bookingId: string, tries = 1) => {
      for (let i = 0; i < tries; i++) {
        try {
          const r = await fetch(`/api/booking?action=status&id=${encodeURIComponent(bookingId)}`);
          const d = await r.json();
          if (r.ok && d.status === "paid") {
            finishPaid(d.reference, d.bookingId);
            return true;
          }
        } catch {
          /* retry */
        }
        if (i < tries - 1) await new Promise((res) => setTimeout(res, 2500));
      }
      return false;
    },
    [finishPaid],
  );

  const startPayment = async () => {
    if (pay.s === "creating" || pay.s === "checkout" || pay.s === "verifying") return; // no double clicks
    setPay({ s: "creating" });
    trackOnce(`booking-init-${key}`, "Booking_Initiated", { service: answers.service, value: 99, currency: "INR", source });
    let data: { status?: string; code?: string; error?: string; bookingId?: string; reference?: string; orderId?: string; keyId?: string; amount?: number; currency?: string } = {};
    try {
      const r = await fetch("/api/booking?action=create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idempotencyKey: key, answers, contact, plan, coupon: coupon?.code, source: `${source} · ${window.location.pathname}` }),
      });
      data = await r.json().catch(() => ({}));
      if (!r.ok) {
        if (r.status === 503 || r.status === 404 || data.code === "payments_not_configured" || data.code === "storage_not_configured") return setPay({ s: "unavailable" });
        return setPay({ s: "error", message: data.error || "Something went wrong. Please try again." });
      }
    } catch {
      return setPay({ s: "error", message: "We couldn't reach our booking server. Check your connection and try again." });
    }

    if (data.status === "paid") return finishPaid(data.reference, data.bookingId);
    if (data.status === "already_booked") return setPay({ s: "already", reference: data.reference });
    if (!Razorpay) return setPay({ s: "error", message: "The secure payment window could not load. Please disable any blocker and try again." });

    setPay({ s: "checkout" });
    const rzp = new Razorpay({
      key: data.keyId,
      order_id: data.orderId,
      amount: data.amount,
      currency: data.currency,
      name: "HastagCreator",
      description: "Strategy session reservation (₹99)",
      image: "/logo.png",
      prefill: { name: contact.name, email: contact.email, contact: normalizePhone(contact.whatsapp) },
      notes: { booking_reference: data.reference },
      theme: { color: "#0033FF" },
      modal: {
        ondismiss: () => setPay((p) => (p.s === "checkout" ? { s: "idle", note: "Payment window closed – your answers are saved. You can try again anytime." } : p)),
      },
      handler: async (resp: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        setPay({ s: "verifying" });
        try {
          const r = await fetch("/api/booking?action=verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ bookingId: data.bookingId, ...resp }),
          });
          const v = await r.json().catch(() => ({}));
          if (r.ok && v.status === "paid") return finishPaid(v.reference, v.bookingId, resp.razorpay_payment_id);
        } catch {
          /* fall through to status polling */
        }
        // Verification didn't come back cleanly – the webhook may still confirm it.
        if (!(await checkStatus(data.bookingId, 3))) setPay({ s: "unconfirmed", bookingId: data.bookingId });
      },
    } as unknown as ConstructorParameters<typeof Razorpay>[0]);
    rzp.on("payment.failed", (resp: { error?: { description?: string } }) => {
      setPay({ s: "error", message: resp?.error?.description ? `Payment failed: ${resp.error.description}` : "Payment failed. No money was taken – please try again." });
    });
    rzp.open();
  };

  // ---------------------------------------------------------------- screens
  const summaryRows = [...summarize(answers), ...pickedRows(plan, coupon)];
  const waSummary = () =>
    whatsappUrl(
      `Hi HastagCreator, I'd like to book a strategy session.\n\n${summaryRows.map(([a, b]) => `${a}: ${b}`).join("\n")}\n\nName: ${contact.name}\nBusiness: ${contact.business}\nWebsite/Instagram: ${contact.presence}`,
    );

  if (pay.s === "paid" || pay.s === "already") {
    return <Confirmation state={pay} contact={contact} onClose={onClose} />;
  }

  const titles: Record<StepId, { q: string; sub?: string }> = {
    service: { q: "What service are you looking for?", sub: "Pick the closest match – we'll fine-tune it on the call." },
    businessType: { q: "What best describes your business?" },
    stage: { q: "What is your current business stage?", sub: "This helps us bring the right benchmarks to the call." },
    videoBudget: { q: branch === "combo" ? "What's your budget for video production?" : "What is your approximate budget?", sub: "For video production (one-time or per month)." },
    adSpend: { q: branch === "combo" ? "And your monthly Meta ad spend?" : "What is your approximate monthly ad spend?", sub: "Your budget paid to Meta, excluding our fee." },
    challenge: { q: "What's your biggest challenge or requirement?" },
    contact: { q: "Where should we send your session details?", sub: "We'll confirm your slot on WhatsApp and email." },
    summary: { q: "You're one step away from your growth strategy." },
  };

  const busy = pay.s === "creating" || pay.s === "checkout" || pay.s === "verifying";

  return (
    <div className="flex h-full flex-col">
      {/* progress */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-xs font-bold">
          <span className="text-primary">
            Step {index + 1} of {steps.length}
          </span>
          <span className="text-muted-foreground">{step === "summary" ? "Review & reserve" : "About 60 seconds"}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={index + 1} aria-label="Questionnaire progress">
          <motion.div className="h-full rounded-full bg-primary" initial={false} animate={{ width: `${((index + 1) / steps.length) * 100}%` }} transition={{ duration: 0.35, ease: "easeOut" }} />
        </div>
      </div>

      <div className="relative flex-1">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: dir * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -24 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <h2 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-extrabold leading-tight tracking-tight text-foreground outline-none md:text-[1.7rem]">
              {titles[step].q}
            </h2>
            {titles[step].sub && <p className="mt-1.5 text-sm text-muted-foreground">{titles[step].sub}</p>}

            <div className="mt-6">
              {step === "service" && <OptionList label={titles.service.q} options={SERVICES} value={answers.service} onSelect={(id) => select("service", id)} icons={SERVICE_ICONS} columns={2} />}
              {step === "businessType" && <OptionList label={titles.businessType.q} options={BUSINESS_TYPES} value={answers.businessType} onSelect={(id) => select("businessType", id)} columns={2} />}
              {step === "stage" && <OptionList label={titles.stage.q} options={STAGES} value={answers.stage} onSelect={(id) => select("stage", id)} />}
              {step === "videoBudget" && <OptionList label={titles.videoBudget.q} options={VIDEO_BUDGETS} value={answers.videoBudget} onSelect={(id) => select("videoBudget", id)} />}
              {step === "adSpend" && <OptionList label={titles.adSpend.q} options={AD_SPENDS} value={answers.adSpend} onSelect={(id) => select("adSpend", id)} />}
              {step === "challenge" && <OptionList label={titles.challenge.q} options={CHALLENGES[branch]} value={answers.challenge} onSelect={(id) => select("challenge", id)} />}

              {step === "contact" && (
                <form
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    next();
                  }}
                  className="grid gap-3.5 sm:grid-cols-2"
                >
                  <Field id="bk-name" label="Full name" autoComplete="name" value={contact.name} onChange={(e) => setContact("name", e.target.value)} error={errors.name} placeholder="Your name" />
                  <Field id="bk-business" label="Business name" autoComplete="organization" value={contact.business} onChange={(e) => setContact("business", e.target.value)} error={errors.business} placeholder="Brand / company" />
                  <Field id="bk-email" label="Email address" type="email" inputMode="email" autoComplete="email" value={contact.email} onChange={(e) => setContact("email", e.target.value)} error={errors.email} placeholder="you@brand.com" />
                  <Field id="bk-wa" label="WhatsApp number" type="tel" inputMode="tel" autoComplete="tel" value={contact.whatsapp} onChange={(e) => setContact("whatsapp", e.target.value)} error={errors.whatsapp} placeholder="+91 98765 43210" />
                  <div className="sm:col-span-2">
                    <Field id="bk-presence" label="Website or Instagram" value={contact.presence} onChange={(e) => setContact("presence", e.target.value)} error={errors.presence} placeholder="yourbrand.com or @yourbrand" autoCapitalize="none" />
                  </div>
                  <button type="submit" className="hidden" aria-hidden tabIndex={-1} />
                  <p className="sm:col-span-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Lock className="h-3.5 w-3.5" /> Used only to schedule your session. No spam.
                  </p>
                </form>
              )}

              {step === "summary" && (
                <div className="space-y-4">
                  <dl className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-white">
                    {summaryRows.map(([k, v]) => (
                      <div key={k} className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                        <dt className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{k}</dt>
                        <dd className="text-sm font-semibold text-foreground sm:text-right">{v}</dd>
                      </div>
                    ))}
                    <div className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                      <dt className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Contact</dt>
                      <dd className="text-sm font-semibold text-foreground sm:text-right">
                        {contact.name} · {contact.business}
                        <span className="block text-xs font-medium text-muted-foreground">
                          {contact.email} · {contact.whatsapp} · {contact.presence}
                        </span>
                      </dd>
                    </div>
                  </dl>
                  <button type="button" onClick={() => goTo("service", -1)} className="text-xs font-bold text-primary underline-offset-4 hover:underline">
                    Edit answers
                  </button>

                  <div className="rounded-2xl bg-primary/[0.06] p-4 ring-1 ring-primary/15">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-display text-lg font-extrabold text-foreground">Reserve your strategy session</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                          ₹99 is a one-time reservation fee for a 1-on-1 strategy call – it is not the price of our services. It keeps the calendar for brands that are serious about growing.
                        </p>
                      </div>
                      <span className="font-display text-3xl font-black text-primary">₹99</span>
                    </div>
                  </div>

                  {pay.s === "unavailable" && (
                    <div role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
                      <p className="font-bold">Online booking is being set up right now.</p>
                      <p className="mt-1">No payment was taken. Send your answers to us on WhatsApp and we'll reserve your slot personally.</p>
                      <a
                        href={waSummary()}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => track("WhatsApp_Click", { cta_location: "booking_unavailable" })}
                        className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-black uppercase tracking-wide text-white"
                      >
                        <MessageCircle className="h-4 w-4" /> Send on WhatsApp
                      </a>
                    </div>
                  )}
                  {pay.s === "error" && (
                    <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive">
                      {pay.message}
                    </p>
                  )}
                  {pay.s === "idle" && pay.note && <p className="rounded-xl bg-secondary px-4 py-3 text-sm text-foreground/80">{pay.note}</p>}
                  {pay.s === "unconfirmed" && (
                    <div role="alert" className="rounded-2xl border border-border bg-white p-4 text-sm">
                      <p className="font-bold">We're still confirming your payment with Razorpay.</p>
                      <p className="mt-1 text-muted-foreground">If money was deducted, your slot is safe – confirmation usually arrives within a minute. Don't pay again.</p>
                      <button type="button" onClick={() => checkStatus(pay.bookingId, 3).then((ok) => !ok && setPay({ s: "unconfirmed", bookingId: pay.bookingId }))} className="mt-3 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-bold">
                        <RefreshCw className="h-3.5 w-3.5" /> Check again
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* navigation */}
      <div className="mt-7 flex items-center gap-3 border-t border-border pt-5">
        {index > 0 && (
          <button type="button" onClick={back} disabled={busy} className="inline-flex h-12 items-center gap-2 rounded-full border border-border bg-white px-5 text-sm font-bold text-foreground transition hover:bg-secondary disabled:opacity-40">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        )}
        {step !== "summary" ? (
          <button
            type="button"
            onClick={next}
            disabled={step !== "contact" && !stepValid(step)}
            className="ml-auto inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-bold text-primary-foreground shadow-[0_10px_24px_-10px_rgba(0,51,255,0.7)] transition hover:bg-primary-hover disabled:opacity-40 disabled:shadow-none"
          >
            {step === "contact" ? "Review my details" : "Continue"} <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          pay.s !== "unavailable" && (
            <button
              type="button"
              onClick={startPayment}
              disabled={busy || pay.s === "unconfirmed"}
              className="ml-auto inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground shadow-[0_10px_24px_-10px_rgba(0,51,255,0.7)] transition hover:bg-primary-hover disabled:opacity-60 sm:flex-none"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> {pay.s === "verifying" ? "Confirming payment…" : pay.s === "checkout" ? "Complete payment in the window" : "Preparing secure payment…"}
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" /> Reserve Your Strategy Session – ₹99
                </>
              )}
            </button>
          )
        )}
      </div>
      {step === "summary" && pay.s !== "unavailable" && (
        <p className="mt-3 text-center text-[11px] font-medium text-muted-foreground sm:text-right">Secure payment by Razorpay · UPI, cards & netbanking</p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// confirmation (only reachable after server-verified payment)
// ---------------------------------------------------------------------------
declare global {
  interface Window {
    Calendly?: { initInlineWidget: (o: { url: string; parentElement: HTMLElement; prefill?: Record<string, string> }) => void };
  }
}

function Confirmation({ state, contact, onClose }: { state: { s: "paid" | "already"; reference: string }; contact: Contact; onClose?: () => void }) {
  const calRef = useRef<HTMLDivElement>(null);
  const [calendlyReady, setCalendlyReady] = useState(false);
  const calendlyUrl = `${CALENDLY_URL}?hide_gdpr_banner=1&primary_color=0033ff`;

  useEffect(() => {
    if (state.s !== "paid") return;
    let tries = 0;
    const t = window.setInterval(() => {
      tries++;
      if (window.Calendly && calRef.current) {
        window.clearInterval(t);
        calRef.current.innerHTML = "";
        window.Calendly.initInlineWidget({ url: calendlyUrl, parentElement: calRef.current, prefill: { name: contact.name, email: contact.email } });
        setCalendlyReady(true);
      } else if (tries > 20) window.clearInterval(t);
    }, 250);
    return () => window.clearInterval(t);
  }, [state.s, calendlyUrl, contact.name, contact.email]);

  if (state.s === "already") {
    return (
      <div className="py-6 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
        <h2 className="mt-4 font-display text-2xl font-extrabold">You've already reserved a session</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          We found a paid booking for these contact details (reference <b className="text-foreground">{state.reference}</b>), so we haven't charged you again. Our team will reach out on WhatsApp – or message us to reschedule.
        </p>
        <a href={whatsappUrl(`Hi HastagCreator, my strategy session reference is ${state.reference}.`)} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-bold text-white">
          <MessageCircle className="h-4 w-4" /> Message us on WhatsApp
        </a>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-start gap-4 rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-200">
        <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-600" />
        <div>
          <h2 className="font-display text-xl font-extrabold text-foreground">Payment confirmed – your slot is reserved</h2>
          <p className="mt-1 text-sm text-foreground/75">
            Booking reference <b>{state.reference}</b>. A strategist will review your answers before the call. Pick a time that suits you below.
          </p>
        </div>
      </div>
      <div ref={calRef} className="mt-5 min-h-[640px] overflow-hidden rounded-2xl border border-border bg-white" />
      {!calendlyReady && (
        <p className="mt-3 text-center text-sm text-muted-foreground">
          Calendar not loading?{" "}
          <a href={calendlyUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-primary underline">
            Open the scheduling page
          </a>
        </p>
      )}
      {onClose && (
        <div className="mt-4 text-center">
          <button type="button" onClick={onClose} className="text-sm font-bold text-muted-foreground hover:text-foreground">
            Close
          </button>
        </div>
      )}
    </div>
  );
}
