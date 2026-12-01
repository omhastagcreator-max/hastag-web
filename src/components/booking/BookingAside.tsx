import { CalendarCheck, CheckCircle2, ShieldCheck } from "lucide-react";

const POINTS = [
  "A 1-on-1 call with a strategist – not a sales rep",
  "Your answers reviewed before the call",
  "A clear recommendation: which videos, which ads, what budget",
];

/** Left-hand context panel shown beside the questionnaire (modal on desktop + /book-session). */
export default function BookingAside() {
  return (
    <div className="flex h-full flex-col justify-between gap-8 bg-charcoal p-8 text-white">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
          <CalendarCheck className="h-3.5 w-3.5" /> Strategy session
        </span>
        <h3 className="mt-5 font-display text-3xl font-extrabold leading-[1.1] tracking-tight">
          Get a growth plan built for <span className="text-[#7d95ff]">your</span> brand.
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-white/65">Answer a few quick questions so we come prepared. It takes about a minute.</p>
        <ul className="mt-7 space-y-3.5">
          {POINTS.map((p) => (
            <li key={p} className="flex gap-3 text-sm text-white/85">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7d95ff]" /> {p}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
        <div className="flex items-center gap-2 text-sm font-bold">
          <ShieldCheck className="h-4 w-4 text-[#7d95ff]" /> Why ₹99?
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-white/60">
          It's a small reservation fee that keeps our strategists' calendar for serious brands. It is not the price of our services.
        </p>
      </div>
    </div>
  );
}
