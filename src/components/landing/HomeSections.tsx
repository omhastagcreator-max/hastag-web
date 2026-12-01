import { ArrowRight, Camera, CheckCircle2, Clapperboard, Megaphone, Smartphone, Target, TrendingUp } from "lucide-react";
import { VideoPortfolioTabs } from "@/components/video/VideoGallery";
import { ALL_LIBRARY_VIDEOS } from "@/data/videoLibrary";
import { META_CASE_STUDY, inr, inrShort } from "@/data/caseStudies";
import { ROUTES } from "@/config/launch";
import { BookSessionButton, FinalBookingCTA, LinkButton, Reveal, Section, SectionHeader } from "@/components/site/primitives";

// ---------------------------------------------------------------------------
// Intro: the two things we sell
// ---------------------------------------------------------------------------
export function HomeOfferings() {
  const cards = [
    {
      to: ROUTES.video,
      icon: Clapperboard,
      eyebrow: "Offering 01",
      title: "Video Production",
      text: "Home style UGC, professional studio shoots and influencer videos – scripted for your buyer and delivered ready to run as ads.",
      chips: [
        { icon: Smartphone, label: "Home UGC" },
        { icon: Camera, label: "Studio shoots" },
        { icon: Megaphone, label: "Influencer videos" },
      ],
      service: undefined,
      cta: "Explore video production",
      dark: false,
    },
    {
      to: ROUTES.meta,
      icon: Target,
      eyebrow: "Offering 02",
      title: "Meta Ads Management",
      text: "Strategy, creative testing, budget optimisation, retargeting and tracking for Facebook & Instagram – built for profitable growth, not vanity metrics.",
      chips: [
        { icon: TrendingUp, label: "ROAS & CPA" },
        { icon: Target, label: "Creative testing" },
        { icon: CheckCircle2, label: "Pixel & CAPI" },
      ],
      service: "meta" as const,
      cta: "Explore Meta Ads management",
      dark: true,
    },
  ];
  return (
    <Section id="services">
      <SectionHeader
        eyebrow="What we do"
        title="Content that sells. Ads that scale it."
        intro="HastagCreator is a creative production and performance marketing team for D2C brands, e-commerce stores and growing businesses. Most agencies do one or the other – we do both, so your videos and your ads work as one system."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {cards.map((c, i) => (
          <Reveal key={c.to} delay={i * 0.08}>
            <div className={`flex h-full flex-col rounded-[2rem] p-7 md:p-10 ${c.dark ? "bg-charcoal text-white" : "border border-border bg-white"}`}>
              <div className="flex items-center justify-between">
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${c.dark ? "bg-white/10 text-[#8fa3ff]" : "bg-primary/[0.08] text-primary"}`}>
                  <c.icon className="h-6 w-6" />
                </span>
                <span className={`text-xs font-bold uppercase tracking-[0.14em] ${c.dark ? "text-white/45" : "text-muted-foreground"}`}>{c.eyebrow}</span>
              </div>
              <h3 className="mt-6 font-display text-3xl font-extrabold tracking-tight">{c.title}</h3>
              <p className={`mt-3 text-base leading-relaxed ${c.dark ? "text-white/70" : "text-muted-foreground"}`}>{c.text}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {c.chips.map((ch) => (
                  <span key={ch.label} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${c.dark ? "bg-white/10 text-white/85" : "bg-secondary text-foreground/80"}`}>
                    <ch.icon className="h-3.5 w-3.5" /> {ch.label}
                  </span>
                ))}
              </div>
              <div className="mt-auto flex flex-col gap-3 pt-8 sm:flex-row">
                <LinkButton to={c.to} variant={c.dark ? "white" : "primary"} source={`home_offering_${c.to.slice(1)}`}>
                  {c.cta} <ArrowRight className="h-4 w-4" />
                </LinkButton>
                <BookSessionButton source={`home_offering_${c.to.slice(1)}_book`} service={c.service} variant={c.dark ? "outline-light" : "outline"} label="Book a session" />
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// Real portfolio from the Video Library sheet
// ---------------------------------------------------------------------------
export function HomeVideoPortfolio() {
  return (
    <Section id="work" tone="soft">
      <div className="mb-8 flex flex-col justify-between gap-6 md:mb-10 md:flex-row md:items-end">
        <SectionHeader align="left" className="!mb-0" eyebrow="Our work" title="Real videos for real brands" intro={`${ALL_LIBRARY_VIDEOS.length} videos across three formats. Tap any video to play it.`} />
        <LinkButton to={ROUTES.video} variant="outline" source="home_portfolio_all" className="shrink-0">
          See the full portfolio <ArrowRight className="h-4 w-4" />
        </LinkButton>
      </div>
      <VideoPortfolioTabs location="home_portfolio" />
    </Section>
  );
}

// ---------------------------------------------------------------------------
// Results summary (full case study lives on /meta-ads#results)
// ---------------------------------------------------------------------------
export function HomeResults() {
  const cs = META_CASE_STUDY;
  const first = cs.meta[0];
  const last = cs.meta[cs.meta.length - 1];
  const storeFirst = cs.store[0];
  const storeLast = cs.store[cs.store.length - 1];
  const kpis = [
    { v: `${last.avgRoas.toFixed(2)}x`, l: "Avg. purchase ROAS", s: `Meta Ads Manager · ${last.label}` },
    { v: `${first.purchases.toLocaleString("en-IN")} → ${last.purchases.toLocaleString("en-IN")}`, l: "Purchases from ads per period", s: "Four consecutive months" },
    { v: `${inr(first.spend / first.purchases)} → ${inr(last.spend / last.purchases)}`, l: "Cost per purchase", s: "Spend ÷ purchases" },
    { v: `${inrShort(storeFirst.totalSales)} → ${inrShort(storeLast.totalSales)}`, l: "Total store sales per period", s: "Shopify Analytics · all channels" },
  ];
  return (
    <Section id="results" tone="dark">
      <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
        <SectionHeader align="left" tone="dark" className="!mb-0" eyebrow="Results" title="What happens when content and ads work together" intro={`One D2C client, ${first.label.split(",")[0]} 2025 to ${last.label.split(" – ")[1]}. Numbers taken directly from their dashboards.`} />
        <div className="flex flex-col gap-3 sm:flex-row">
          <LinkButton to={ROUTES.metaSection("results")} variant="outline-light" source="home_results_case_study">
            See the full case study
          </LinkButton>
        </div>
      </div>
      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 md:gap-4">
        {kpis.map((k, i) => (
          <Reveal key={k.l} delay={i * 0.05}>
            <div className={`h-full rounded-3xl p-6 ${i === 0 ? "bg-primary" : "bg-white/[0.06] ring-1 ring-white/10"}`}>
              <div className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">{k.v}</div>
              <div className="mt-2 text-xs font-bold uppercase tracking-wider text-white/85">{k.l}</div>
              <div className="mt-1 text-xs text-white/55">{k.s}</div>
            </div>
          </Reveal>
        ))}
      </div>
      <div className="mt-10">
        <BookSessionButton source="home_results" variant="white" label="Book Your Strategy Session" />
      </div>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// Final CTA
// ---------------------------------------------------------------------------
export function HomeFinalCTA() {
  return (
    <FinalBookingCTA
      source="home_final_cta"
      title="Ready to grow with videos that sell and ads that scale?"
      text="Answer a few quick questions, reserve your slot for ₹99, and get a 1-on-1 strategy session built around your brand, your budget and your goals."
    />
  );
}
