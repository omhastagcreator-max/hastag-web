import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Crosshair,
  Eye,
  Filter,
  FlaskConical,
  Gauge,
  Layers,
  LineChart,
  Map,
  Maximize2,
  Radar,
  RefreshCcw,
  Repeat,
  Scale,
  ScanSearch,
  ShoppingCart,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
  Video,
  Wallet,
  X,
  Zap,
  Activity,
  Clapperboard,
  BadgeCheck,
  Coins,
} from "lucide-react";
import { META_CASE_STUDY, inr, inrShort } from "@/data/caseStudies";
import { BookSessionButton, Eyebrow, FeatureCard, FinalBookingCTA, LinkButton, Reveal, Section, SectionHeader, usePageViewEvent } from "@/components/site/primitives";
import { useIsPreview } from "@/cms/ChromeContext";
import { cn } from "@/lib/utils";

const cs = META_CASE_STUDY;
const latest = cs.meta[cs.meta.length - 1];
const first = cs.meta[0];

// ---------------------------------------------------------------------------
// 1. Hero
// ---------------------------------------------------------------------------
export function MetaAdsHero() {
  usePageViewEvent("Meta_Ads_Page_View", "meta-ads");
  return (
    <section className="relative overflow-hidden bg-background pb-16 pt-28 md:pb-24 md:pt-36">
      <div aria-hidden className="pointer-events-none absolute -left-40 top-0 h-[520px] w-[520px] rounded-full bg-primary/[0.07] blur-3xl" />
      <div className="container-main relative grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
        <div className="text-center lg:text-left">
          <Eyebrow>
            <Target className="h-3.5 w-3.5" /> Meta Ads for D2C & e-commerce
          </Eyebrow>
          <h1 className="mt-5 text-balance font-display text-[2.35rem] font-extrabold leading-[1.04] tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem]">
            Stop spending on ads. <span className="text-primary">Start building a predictable revenue engine.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg lg:mx-0">
            We help brands acquire customers, improve ROAS and scale profitably through strategic Meta Ads management, creative testing and continuous optimisation.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <BookSessionButton source="meta_hero" service="meta" label="Book Your Strategy Session" />
            <LinkButton to="#results" variant="outline" source="meta_hero_results">
              Explore Our Results
            </LinkButton>
          </div>
        </div>

        {/* Real numbers from Ads Manager */}
        <Reveal delay={0.1}>
          <div className="mx-auto w-full max-w-md rounded-3xl border border-border bg-white p-6 shadow-[0_30px_70px_-35px_rgba(9,9,11,0.35)] md:p-7">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">Client account · Meta Ads Manager</p>
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-700">Verified</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-foreground">{latest.label}</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {[
                ["Purchases", latest.purchases.toLocaleString("en-IN")],
                ["Avg. purchase ROAS", `${latest.avgRoas.toFixed(2)}x`],
                ["Amount spent", inrShort(latest.spend)],
                ["Cost / purchase", inr(latest.spend / latest.purchases)],
              ].map(([l, v]) => (
                <div key={l} className="rounded-2xl bg-secondary/70 p-4">
                  <div className="font-display text-2xl font-extrabold text-foreground">{v}</div>
                  <div className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{l}</div>
                </div>
              ))}
            </div>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
              Monthly purchases up from {first.purchases.toLocaleString("en-IN")} to {latest.purchases.toLocaleString("en-IN")} in four months.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 2. Problems we solve
// ---------------------------------------------------------------------------
const PROBLEMS = [
  { icon: Wallet, title: "High customer acquisition cost", text: "Every new customer costs more than they're worth on the first order." },
  { icon: TrendingDown, title: "Poor or unpredictable ROAS", text: "Great week, terrible week – and no clear reason why." },
  { icon: RefreshCcw, title: "Ad fatigue", text: "Winning ads die after a few days and there's nothing ready to replace them." },
  { icon: Gauge, title: "Rising CPMs", text: "You're paying more to reach the same people as competition heats up." },
  { icon: Clapperboard, title: "Creatives that don't perform", text: "Nice-looking ads that get likes but no purchases." },
  { icon: Repeat, title: "Weak retargeting", text: "Visitors and cart abandoners leave and never see a reason to come back." },
  { icon: Scale, title: "Scaling kills profitability", text: "Increase the budget and the CPA jumps – so you stay stuck at the same spend." },
  { icon: Radar, title: "Broken conversion tracking", text: "Pixel gaps and missing events mean Meta optimises on bad data." },
  { icon: ShoppingCart, title: "Landing page & checkout drop-off", text: "Clicks arrive, but the store doesn't turn them into orders." },
  { icon: Activity, title: "No structured optimisation", text: "Random changes, no testing plan and decisions made on gut feeling." },
];

export function MetaProblems() {
  return (
    <Section tone="soft" id="problems">
      <SectionHeader eyebrow="Sound familiar?" title="The problems we fix every week" intro="If you're spending on Meta Ads but the returns feel like a lottery, it's usually one or more of these." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {PROBLEMS.map((p, i) => (
          <Reveal key={p.title} delay={(i % 5) * 0.04}>
            <div className="h-full rounded-2xl border border-border bg-white p-5">
              <p.icon className="h-5 w-5 text-red-500" />
              <h3 className="mt-3 font-display text-[15px] font-bold leading-snug text-foreground">{p.title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{p.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <div className="mt-10 text-center">
        <BookSessionButton source="meta_problems" service="meta" label="Get my account reviewed" />
      </div>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// 3. Services
// ---------------------------------------------------------------------------
const SERVICES = [
  { icon: Map, title: "Strategy & account planning", text: "Goals, unit economics and a 90-day plan: what to test, what to spend and what success looks like." },
  { icon: Layers, title: "Campaign architecture & setup", text: "A clean structure for prospecting, retargeting and testing – so budget goes where it should." },
  { icon: Users, title: "Audience research & targeting", text: "Customer research, lookalikes and broad targeting set up to let Meta's delivery find buyers." },
  { icon: FlaskConical, title: "Creative strategy & testing", text: "A steady pipeline of hooks, angles and formats tested in a structured way." },
  { icon: Video, title: "UGC & video ad integration", text: "Our own UGC, studio and influencer videos built straight into your ad account.", link: "/video-production" },
  { icon: Coins, title: "Campaign budget optimisation", text: "Budgets moved daily towards what's profitable and away from what isn't." },
  { icon: Filter, title: "Retargeting & funnel optimisation", text: "Visitors, cart and checkout abandoners brought back with the right message." },
  { icon: TrendingUp, title: "Scaling winning campaigns", text: "Controlled budget increases and new audiences once performance is proven." },
  { icon: Radar, title: "Pixel, CAPI & conversion tracking", text: "Meta Pixel and Conversions API set up and checked so every purchase is counted." },
  { icon: BarChart3, title: "Performance reporting & analytics", text: "Clear reports on spend, CPA, ROAS and revenue – and what we're doing next." },
];

export function MetaServices() {
  return (
    <Section id="services">
      <SectionHeader eyebrow="What we do" title="Our Meta Ads services" intro="End-to-end management of your Facebook & Instagram advertising – from strategy and creatives to tracking and reporting." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {SERVICES.map((s, i) => (
          <Reveal key={s.title} delay={(i % 5) * 0.04}>
            <div className="group flex h-full flex-col rounded-3xl border border-border bg-white p-6 transition-colors hover:border-primary/40">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/[0.08] text-primary">
                  <s.icon className="h-5 w-5" />
                </span>
                <span className="font-display text-sm font-bold text-muted-foreground/50">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="mt-4 font-display text-base font-bold leading-snug text-foreground">{s.title}</h3>
              <p className="mt-2 flex-1 text-[13px] leading-relaxed text-muted-foreground">{s.text}</p>
              {s.link && (
                <Link to={s.link} onClick={() => window.scrollTo(0, 0)} className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-primary">
                  See our video work <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// 4. Optimisation strategy (connected stages)
// ---------------------------------------------------------------------------
const STAGES = [
  { letter: "A", icon: ScanSearch, title: "Account audit", items: ["Campaign-level analysis", "Ad-set-level analysis", "Individual ad-level analysis", "Budget allocation", "Historical performance", "Audience overlap", "Tracking & attribution"] },
  { letter: "B", icon: FlaskConical, title: "Creative testing", items: ["Test different hooks", "Test video formats", "Test messaging", "Compare creative performance", "Identify winning creatives", "Reduce creative fatigue"] },
  { letter: "C", icon: Coins, title: "Budget optimisation", items: ["Identify profitable campaigns", "Reduce wasted spend", "Reallocate budgets", "Scale winning ad sets & campaigns", "Monitor before increasing budgets"] },
  { letter: "D", icon: Filter, title: "Funnel optimisation", items: ["CTR & landing page views", "Add-to-cart rate", "Checkout initiation", "Purchase conversion", "Find conversion bottlenecks"] },
  { letter: "E", icon: Repeat, title: "Retargeting", items: ["Website visitors", "Add-to-cart audiences", "Initiate-checkout audiences", "Engaged social audiences", "Customer retention campaigns"] },
  { letter: "F", icon: RefreshCcw, title: "Continuous optimisation", items: ["Daily performance monitoring", "Structured testing", "Weekly performance reviews", "Strategic scaling decisions"] },
];

const FUNNEL = ["Impressions", "Clicks (CTR)", "Landing page views", "Add to cart", "Checkout", "Purchase"];

export function MetaOptimisation() {
  const [active, setActive] = useState(0);
  const st = STAGES[active];
  return (
    <Section tone="dark" id="optimisation">
      <SectionHeader tone="dark" eyebrow="How we optimise" title="Our optimisation system" intro="Not a one-time setup. A loop we run on every account – audit, test, reallocate, fix the funnel, retarget, repeat." />

      {/* Desktop: connected stage selector + detail panel */}
      <div className="hidden gap-8 lg:grid lg:grid-cols-[1fr_1.15fr]">
        <ol className="relative space-y-2" role="tablist" aria-label="Optimisation stages">
          <span aria-hidden className="absolute bottom-6 left-[27px] top-6 w-px bg-white/15" />
          {STAGES.map((s, i) => (
            <li key={s.letter}>
              <button
                type="button"
                role="tab"
                aria-selected={active === i}
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                className={cn("relative flex w-full items-center gap-4 rounded-2xl px-3 py-3 text-left transition", active === i ? "bg-white/10" : "hover:bg-white/[0.05]")}
              >
                <span className={cn("relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-extrabold transition", active === i ? "bg-primary text-white" : "bg-charcoal text-white/60 ring-1 ring-white/20")}>
                  {s.letter}
                </span>
                <span className={cn("font-display text-lg font-bold", active === i ? "text-white" : "text-white/60")}>{s.title}</span>
                <ArrowRight className={cn("ml-auto h-4 w-4 transition", active === i ? "text-[#8fa3ff]" : "text-transparent")} />
              </button>
            </li>
          ))}
          <li className="flex items-center gap-2 pl-[18px] pt-2 text-xs font-semibold text-white/45">
            <RefreshCcw className="h-3.5 w-3.5" /> Stage F feeds straight back into A
          </li>
        </ol>
        <div className="rounded-3xl bg-white/[0.05] p-8 ring-1 ring-white/10" role="tabpanel">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white">
              <st.icon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8fa3ff]">Stage {st.letter}</p>
              <h3 className="font-display text-2xl font-extrabold text-white">{st.title}</h3>
            </div>
          </div>
          <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {st.items.map((it) => (
              <li key={it} className="flex items-center gap-2.5 rounded-xl bg-white/[0.06] px-4 py-3 text-sm font-medium text-white/90">
                <Zap className="h-4 w-4 shrink-0 text-[#8fa3ff]" /> {it}
              </li>
            ))}
          </ul>
          {st.letter === "D" && (
            <div className="mt-6">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-white/50">The funnel we measure</p>
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-white/80">
                {FUNNEL.map((f, i) => (
                  <span key={f} className="flex items-center gap-1.5">
                    <span className="rounded-lg bg-white/10 px-2.5 py-1.5">{f}</span>
                    {i < FUNNEL.length - 1 && <ArrowRight className="h-3 w-3 text-white/40" />}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile / tablet: connected cards */}
      <ol className="relative space-y-4 lg:hidden">
        <span aria-hidden className="absolute bottom-8 left-[27px] top-8 w-px bg-white/15" />
        {STAGES.map((s) => (
          <li key={s.letter} className="relative flex gap-4">
            <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary font-display text-lg font-extrabold text-white">{s.letter}</span>
            <div className="flex-1 rounded-2xl bg-white/[0.05] p-5 ring-1 ring-white/10">
              <h3 className="font-display text-lg font-bold text-white">{s.title}</h3>
              <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                {s.items.map((it) => (
                  <li key={it} className="flex items-start gap-2 text-sm text-white/75">
                    <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8fa3ff]" /> {it}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// 5. Results & case studies
// ---------------------------------------------------------------------------
function Bars({ rows, format, accent = "bg-primary" }: { rows: { label: string; value: number }[]; format: (n: number) => string; accent?: string }) {
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <div className="flex h-48 items-end gap-3 md:gap-4" role="img" aria-label={rows.map((r) => `${r.label}: ${format(r.value)}`).join("; ")}>
      {rows.map((r, i) => (
        <div key={r.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
          <span className="text-xs font-bold text-foreground">{format(r.value)}</span>
          <div className={cn("w-full rounded-t-xl transition-all", accent, i === rows.length - 1 ? "opacity-100" : "opacity-40")} style={{ height: `${Math.max(6, (r.value / max) * 100)}%` }} />
          <span className="text-center text-[10px] font-semibold leading-tight text-muted-foreground">{r.label}</span>
        </div>
      ))}
    </div>
  );
}

const shortPeriod = (l: string) => l.replace(/, 20\d\d/g, "").replace(/ – .*/, "").trim();

export function MetaResults() {
  const preview = useIsPreview();
  const showPlaceholders = preview || import.meta.env.DEV;
  const [zoom, setZoom] = useState<string | null>(null);
  const growth = Math.round(((cs.store[cs.store.length - 1].totalSales - cs.store[0].totalSales) / cs.store[0].totalSales) * 100);
  const purchaseGrowth = Math.round(((latest.purchases - first.purchases) / first.purchases) * 100);

  const facts: { label: string; value: React.ReactNode | null }[] = [
    { label: "Brand", value: cs.brand },
    { label: "Industry", value: cs.industry },
    { label: "Advertising objective", value: cs.objective },
    { label: "Challenge", value: cs.challenge },
    { label: "Ad spend", value: `${inr(first.spend)} → ${inr(latest.spend)} per period` },
    { label: "Revenue from Meta Ads", value: cs.adRevenue },
    { label: "Purchase ROAS (Ads Manager average)", value: `${first.avgRoas.toFixed(2)}x → ${latest.avgRoas.toFixed(2)}x` },
    { label: "Measurement period", value: `${first.label.split(" – ")[0]}, 2025 – ${latest.label.split(" – ")[1]}` },
  ];

  return (
    <Section id="results">
      <SectionHeader eyebrow="Results" title="Real numbers from a real account" intro="Straight from the client's Meta Ads Manager and Shopify dashboards – four consecutive months. Tap any screenshot to see the original." />

      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {[
          { v: `${latest.avgRoas.toFixed(2)}x`, l: "Avg. purchase ROAS", s: `latest period · from ${first.avgRoas.toFixed(2)}x` },
          { v: latest.purchases.toLocaleString("en-IN"), l: "Purchases from ads", s: `latest period · +${purchaseGrowth}% vs first` },
          { v: inr(latest.spend / latest.purchases), l: "Cost per purchase", s: `from ${inr(first.spend / first.purchases)} (calculated)` },
          { v: `+${growth}%`, l: "Store sales growth", s: `${inrShort(cs.store[0].totalSales)} → ${inrShort(cs.store[cs.store.length - 1].totalSales)} per period` },
        ].map((k, i) => (
          <Reveal key={k.l} delay={i * 0.05}>
            <div className={cn("h-full rounded-3xl p-5 md:p-6", i === 0 ? "bg-primary text-white" : "border border-border bg-white")}>
              <div className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{k.v}</div>
              <div className={cn("mt-2 text-xs font-bold uppercase tracking-wider", i === 0 ? "text-white/80" : "text-foreground")}>{k.l}</div>
              <div className={cn("mt-1 text-xs", i === 0 ? "text-white/65" : "text-muted-foreground")}>{k.s}</div>
            </div>
          </Reveal>
        ))}
      </div>

      {/* charts */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-border bg-white p-6">
          <div className="mb-5 flex items-baseline justify-between gap-3">
            <h3 className="font-display text-lg font-bold">Purchases from Meta Ads</h3>
            <span className="text-xs text-muted-foreground">Ads Manager · per period</span>
          </div>
          <Bars rows={cs.meta.map((m) => ({ label: shortPeriod(m.label), value: m.purchases }))} format={(n) => n.toLocaleString("en-IN")} />
        </div>
        <div className="rounded-3xl border border-border bg-white p-6">
          <div className="mb-5 flex items-baseline justify-between gap-3">
            <h3 className="font-display text-lg font-bold">Total store sales</h3>
            <span className="text-xs text-muted-foreground">Shopify · all channels</span>
          </div>
          <Bars rows={cs.store.map((m) => ({ label: shortPeriod(m.label), value: m.totalSales }))} format={inrShort} accent="bg-emerald-500" />
        </div>
      </div>

      {/* period table */}
      <div className="mt-4 overflow-x-auto rounded-3xl border border-border bg-white">
        <table className="w-full min-w-[620px] text-left text-sm">
          <caption className="sr-only">Meta Ads results by period</caption>
          <thead className="border-b border-border bg-secondary/60 text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-5 py-3 font-bold">Period (Ads Manager)</th>
              <th className="px-5 py-3 font-bold">Amount spent</th>
              <th className="px-5 py-3 font-bold">Purchases</th>
              <th className="px-5 py-3 font-bold">Cost / purchase*</th>
              <th className="px-5 py-3 font-bold text-primary">Avg. purchase ROAS</th>
              <th className="px-5 py-3 font-bold">Proof</th>
            </tr>
          </thead>
          <tbody>
            {cs.meta.map((m) => (
              <tr key={m.label} className="border-b border-border last:border-0">
                <td className="px-5 py-3 font-semibold">{m.label}</td>
                <td className="px-5 py-3">{inr(m.spend)}</td>
                <td className="px-5 py-3">{m.purchases.toLocaleString("en-IN")}</td>
                <td className="px-5 py-3">{inr(m.spend / m.purchases)}</td>
                <td className="px-5 py-3 font-bold text-primary">{m.avgRoas.toFixed(2)}x</td>
                <td className="px-5 py-3">
                  <button type="button" onClick={() => setZoom(m.screenshot)} className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">
                    <Eye className="h-3.5 w-3.5" /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="border-t border-border px-5 py-3 text-[11px] leading-relaxed text-muted-foreground">
          *Cost per purchase = amount spent ÷ purchases. ROAS is the “Average” shown in the Ads Manager summary row. Store sales are Shopify total sales for the matching period and include all channels.
        </p>
      </div>

      {/* case study card */}
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-3xl border border-border bg-white p-6 md:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Case study</p>
          <h3 className="mt-2 font-display text-2xl font-extrabold">{cs.brand || cs.industry || "D2C brand"}</h3>
          <dl className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {facts
              .filter((f) => f.value || showPlaceholders)
              .map((f) => (
                <div key={f.label}>
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{f.label}</dt>
                  <dd className={cn("mt-1 text-sm font-semibold", !f.value && "rounded-lg border border-dashed border-amber-400 bg-amber-50 px-2 py-1 text-amber-800")}>
                    {f.value || "To fill in – src/data/caseStudies.ts"}
                  </dd>
                </div>
              ))}
          </dl>
          {(cs.strategy?.length || showPlaceholders) && (
            <div className="mt-6">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Strategy implemented</p>
              {cs.strategy?.length ? (
                <ul className="mt-2 space-y-1.5 text-sm">
                  {cs.strategy.map((s) => (
                    <li key={s} className="flex gap-2">
                      <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {s}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 rounded-lg border border-dashed border-amber-400 bg-amber-50 px-2 py-1 text-sm font-semibold text-amber-800">To fill in – src/data/caseStudies.ts</p>
              )}
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[...cs.meta.slice(-2), ...cs.store.slice(-2)].map((m) => (
            <button key={m.screenshot} type="button" onClick={() => setZoom(m.screenshot)} className="group relative overflow-hidden rounded-2xl border border-border bg-white" aria-label={`View screenshot: ${m.label}`}>
              <img src={m.screenshot} alt={`Dashboard screenshot, ${m.label}`} loading="lazy" className="aspect-[4/3] w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute right-2 top-2 rounded-full bg-black/55 p-1.5 text-white opacity-0 transition group-hover:opacity-100">
                <Maximize2 className="h-3.5 w-3.5" />
              </span>
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-2 pt-6 text-left text-[10px] font-bold text-white">
                {m.screenshot.includes("meta") ? "Meta Ads Manager" : "Shopify Analytics"} · {shortPeriod(m.label)}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 text-center">
        <BookSessionButton source="meta_results" service="meta" label="Get results like these" />
      </div>

      {zoom && (
        <div role="dialog" aria-modal="true" aria-label="Screenshot" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur" onClick={() => setZoom(null)}>
          <button type="button" aria-label="Close" className="absolute right-4 top-4 rounded-full bg-white/15 p-2.5 text-white" onClick={() => setZoom(null)}>
            <X className="h-5 w-5" />
          </button>
          <img src={zoom} alt="Dashboard screenshot" className="max-h-[88vh] max-w-full rounded-xl shadow-2xl" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </Section>
  );
}

// ---------------------------------------------------------------------------
// 6. Why choose us (keeps the original page's "LTV > CAC" philosophy)
// ---------------------------------------------------------------------------
const WHY = [
  { icon: Target, title: "Performance-first", text: "Every decision is judged on purchases, CPA and ROAS." },
  { icon: Clapperboard, title: "Creative + media buying together", text: "The team making your videos sits next to the team running your ads." },
  { icon: LineChart, title: "Data-driven optimisation", text: "Changes are made on numbers and tests, not hunches." },
  { icon: FlaskConical, title: "Structured creative testing", text: "A testing plan for hooks, formats and messages – every week." },
  { icon: Filter, title: "Funnel-level analysis", text: "We look past the ad: landing page, cart and checkout too." },
  { icon: Eye, title: "Transparent reporting", text: "You see what we see – spend, results and the plan for next week." },
  { icon: Crosshair, title: "Profit over vanity metrics", text: "Reach and likes don't pay salaries. Profitable growth does." },
];

export function MetaWhyUs() {
  return (
    <Section tone="soft" id="why-us">
      <SectionHeader eyebrow="Why HastagCreator" title="A performance partner, not just an agency that launches campaigns." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {WHY.map((w, i) => (
          <Reveal key={w.title} delay={(i % 4) * 0.05}>
            <FeatureCard icon={w.icon} title={w.title}>
              {w.text}
            </FeatureCard>
          </Reveal>
        ))}
        <Reveal delay={0.15}>
          <div className="flex h-full flex-col justify-between rounded-3xl bg-foreground p-6 text-white md:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/55">Our optimisation model</p>
            <p className="mt-4 font-display text-2xl font-extrabold leading-tight">
              Lifetime value <span className="text-[#8fa3ff]">&gt;</span> customer acquisition cost
            </p>
            <p className="mt-3 text-sm text-white/60">Budgets follow verified unit economics – so growth stays profitable.</p>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// 7. Final CTA
// ---------------------------------------------------------------------------
export function MetaFinalCTA() {
  return (
    <FinalBookingCTA
      source="meta_final_cta"
      service="meta"
      title="Your next growth phase starts with a better advertising strategy."
      text="Book a 1-on-1 session. We'll look at your account, your creatives and your funnel – and show you where the growth is."
    />
  );
}
