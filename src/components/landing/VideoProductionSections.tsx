import {
  BadgeCheck,
  Box,
  Camera,
  CheckCircle2,
  Clapperboard,
  FlaskConical,
  Layers,
  LineChart,
  MessageSquareQuote,
  Repeat,
  ScanSearch,
  Sparkles,
  Target,
  Wand2,
  Eye,
  ShieldCheck,
  Megaphone,
  Smartphone,
} from "lucide-react";
import YouTubeReel from "@/components/video/YouTubeReel";
import VideoGallery from "@/components/video/VideoGallery";
import { ALL_LIBRARY_VIDEOS, VIDEO_LIBRARY, mixedLibrary } from "@/data/videoLibrary";
import type { VideoGroup } from "@/lib/videoCategories";
import type { BookingServiceId } from "@/components/BookingProvider";
import { BookSessionButton, Eyebrow, FeatureCard, FinalBookingCTA, LinkButton, Reveal, Section, SectionHeader, usePageViewEvent } from "@/components/site/primitives";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// 1. Hero
// ---------------------------------------------------------------------------
export function VideoProductionHero() {
  usePageViewEvent("Video_Service_Page_View", "video-production");
  const reels = mixedLibrary(6);
  return (
    <section className="relative overflow-hidden bg-background pb-16 pt-28 md:pb-24 md:pt-36">
      <div aria-hidden className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full bg-primary/[0.07] blur-3xl" />
      <div className="container-main relative grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        <div className="text-center lg:text-left">
          <Eyebrow>
            <Clapperboard className="h-3.5 w-3.5" /> Video production for growing brands
          </Eyebrow>
          <h1 className="mt-5 text-balance font-display text-[2.35rem] font-extrabold leading-[1.04] tracking-tight text-foreground sm:text-5xl lg:text-[3.6rem]">
            Your brand needs more than just content. <span className="text-primary">It needs videos that convert.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg lg:mx-0">
            From authentic UGC to professional studio shoots and influencer collaborations, we create video content that builds trust, captures attention and drives sales.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <LinkButton to="#solutions" variant="primary" source="vp_hero_explore">
              Explore Our Video Solutions
            </LinkButton>
            <BookSessionButton source="vp_hero" variant="outline" label="Book Your Strategy Call" />
          </div>
          <dl className="mx-auto mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-border pt-6 lg:mx-0">
            {[
              [String(ALL_LIBRARY_VIDEOS.length), "Brand videos on this page"],
              ["3", "Video formats"],
              ["9:16", "Made for Reels & ads"],
            ].map(([v, l]) => (
              <div key={l}>
                <dt className="sr-only">{l}</dt>
                <dd className="font-display text-2xl font-extrabold text-foreground md:text-3xl">{v}</dd>
                <dd className="mt-1 text-[11px] font-semibold uppercase leading-tight tracking-wider text-muted-foreground">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Montage of real client videos – only the highlighted reel previews, the rest are thumbnails */}
        <div className="relative mx-auto w-full max-w-[560px]">
          <div className="grid grid-cols-3 gap-3 md:gap-4">
            {[0, 1, 2].map((col) => (
              <div key={col} className={cn("flex flex-col gap-3 md:gap-4", col === 1 ? "-mt-2" : "mt-10", col !== 1 && "max-sm:[&>*:nth-child(2)]:hidden")}>
                {reels.slice(col * 2, col * 2 + 2).map((v, i) => (
                  <YouTubeReel key={v.id} video={v} compact priority={i === 0} autoPreview={col === 1 && i === 0} showCategory={col === 1} location="vp_hero_montage" className={col === 1 && i === 0 ? "ring-4 ring-background" : ""} />
                ))}
              </div>
            ))}
          </div>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent max-sm:hidden" />
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 2. Why video content matters
// ---------------------------------------------------------------------------
const WHY_VIDEO = [
  { icon: ShieldCheck, title: "Builds trust and credibility", text: "Seeing a real person use your product answers the question every buyer has: “Does this actually work?”" },
  { icon: Box, title: "Shows the product better than photos", text: "Texture, size, fit, before-and-after – video shows what a static image can only describe." },
  { icon: Eye, title: "Earns attention in the feed", text: "Movement, faces and a strong first second stop the scroll on Reels, Stories and Feed." },
  { icon: Sparkles, title: "Explains benefits in seconds", text: "A 20-second demo can say what a product page needs a whole scroll to explain." },
  { icon: Layers, title: "Feeds your Meta Ads with variations", text: "Different hooks, faces and edits give the algorithm fresh creatives to test." },
  { icon: Repeat, title: "Powers retargeting and acquisition", text: "Demo videos for cold audiences, testimonials and offers for people who already visited." },
  { icon: FlaskConical, title: "Lets you test creative angles", text: "Price, problem, lifestyle, social proof – find out which story actually sells your product." },
];

export function WhyVideoMatters() {
  return (
    <Section tone="soft" id="why-video">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeader
            align="left"
            className="!mb-6"
            eyebrow="Why video"
            title="Buyers trust what they can see."
            intro="Modern customers scroll past polished claims. They stop for proof – a real person, a real product, a real result. That's what good video gives your brand."
          />
          <BookSessionButton source="vp_why_video" variant="primary" label="Plan my video strategy" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {WHY_VIDEO.map((w, i) => (
            <Reveal key={w.title} delay={(i % 2) * 0.06} className={i === WHY_VIDEO.length - 1 ? "sm:col-span-2" : ""}>
              <FeatureCard icon={w.icon} title={w.title}>
                {w.text}
              </FeatureCard>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// 3. Service sections (one per format)
// ---------------------------------------------------------------------------
interface ServiceContent {
  id: string;
  group: VideoGroup;
  service: BookingServiceId;
  number: string;
  icon: React.ElementType;
  name: string;
  positioning: string;
  description: string;
  useCases: string[];
  points: string[];
  cta: string;
  galleryTitle: string;
  tone: "light" | "soft" | "dark";
}

const SERVICES: ServiceContent[] = [
  {
    id: "home-ugc",
    group: "ugc",
    service: "ugc",
    number: "01",
    icon: Smartphone,
    name: "Home Style UGC Videos",
    positioning: "Authentic-looking videos that make customers feel like they're watching a real person share a genuine product experience.",
    description:
      "User-generated-style content is shot by creators in real homes, on a phone, in the same format your customers post themselves. It doesn't look like an ad – which is exactly why it works as one.",
    useCases: ["Meta & Instagram ads", "Testimonials", "Unboxing & first use", "Problem → solution demos", "Retargeting creatives"],
    points: [
      "Relatable, natural presentation",
      "Builds consumer trust",
      "Product demonstrations and testimonials",
      "Made for Meta and Instagram advertising",
      "Multiple creative angles and hooks",
      "Cost-effective creative production",
    ],
    cta: "Get UGC videos for my brand",
    galleryTitle: "Home style UGC we've made",
    tone: "soft",
  },
  {
    id: "studio-shoot",
    group: "studio",
    service: "studio",
    number: "02",
    icon: Camera,
    name: "Professional Studio Shoot Videos",
    positioning: "Premium product videos designed to make your brand stand out.",
    description:
      "Controlled lighting, clean sets and product-first storytelling. Studio shoots show every detail of your product and position your brand as premium – on your website, your social channels and in paid campaigns.",
    useCases: ["Website & product pages", "Launch videos", "Paid campaigns", "Lifestyle & promotional", "Social media"],
    points: [
      "Professional lighting and production",
      "Product-focused storytelling",
      "Premium brand positioning",
      "High-quality product demonstrations",
      "Lifestyle and promotional content",
      "Ready for websites, social media and paid campaigns",
    ],
    cta: "Plan a studio shoot",
    galleryTitle: "Studio shoots we've made",
    tone: "dark",
  },
  {
    id: "influencer-videos",
    group: "influencer",
    service: "influencer",
    number: "03",
    icon: Megaphone,
    name: "Influencer Videos",
    positioning: "Leverage creator credibility to connect with your target audience and make your products more relatable.",
    description:
      "Creators who already have your customers' attention introduce your product in their own voice. You get reach, social proof and content you can turn into high-performing ad creatives.",
    useCases: ["Creator reviews", "Brand awareness", "Product launches", "Testimonials", "Paid social creatives"],
    points: [
      "Creator-led storytelling",
      "Audience trust and relatability",
      "Product reviews and demonstrations",
      "Influencer-led testimonials",
      "Brand awareness and engagement",
      "Advertising creatives for paid social campaigns",
    ],
    cta: "Find creators for my brand",
    galleryTitle: "Influencer videos we've made",
    tone: "light",
  },
];

function ServiceSection({ s }: { s: ServiceContent }) {
  const dark = s.tone === "dark";
  const videos = VIDEO_LIBRARY[s.group];
  return (
    <Section id={s.id} tone={s.tone}>
      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <Reveal>
          <div className={cn("flex items-center gap-3 text-sm font-bold", dark ? "text-[#8fa3ff]" : "text-primary")}>
            <span className={cn("flex h-10 w-10 items-center justify-center rounded-2xl", dark ? "bg-white/10" : "bg-primary/[0.08]")}>
              <s.icon className="h-5 w-5" />
            </span>
            <span className="tracking-[0.14em]">{s.number} — FORMAT</span>
          </div>
          <h2 className={cn("mt-5 font-display text-3xl font-extrabold leading-[1.1] tracking-tight md:text-[2.6rem]", dark ? "text-white" : "text-foreground")}>{s.name}</h2>
          <blockquote className={cn("mt-5 border-l-4 pl-4 font-display text-lg font-semibold leading-snug md:text-xl", dark ? "border-[#8fa3ff] text-white/90" : "border-primary text-foreground")}>
            {s.positioning}
          </blockquote>
          <p className={cn("mt-5 text-base leading-relaxed", dark ? "text-white/65" : "text-muted-foreground")}>{s.description}</p>
          <div className="mt-6">
            <p className={cn("mb-2.5 text-xs font-bold uppercase tracking-[0.14em]", dark ? "text-white/50" : "text-muted-foreground")}>Best for</p>
            <div className="flex flex-wrap gap-2">
              {s.useCases.map((u) => (
                <span key={u} className={cn("rounded-full px-3 py-1.5 text-xs font-semibold", dark ? "bg-white/10 text-white/85" : "border border-border bg-white text-foreground/80")}>
                  {u}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <div className={cn("rounded-3xl p-6 md:p-8", dark ? "bg-white/[0.05] ring-1 ring-white/10" : "border border-border bg-white shadow-[0_20px_50px_-30px_rgba(9,9,11,0.25)]")}>
            <p className={cn("text-xs font-bold uppercase tracking-[0.14em]", dark ? "text-[#8fa3ff]" : "text-primary")}>Why brands choose it</p>
            <ul className="mt-5 space-y-3.5">
              {s.points.map((p) => (
                <li key={p} className={cn("flex gap-3 text-[15px] font-medium", dark ? "text-white/90" : "text-foreground")}>
                  <CheckCircle2 className={cn("mt-0.5 h-5 w-5 shrink-0", dark ? "text-[#8fa3ff]" : "text-primary")} /> {p}
                </li>
              ))}
            </ul>
            <BookSessionButton source={`vp_${s.group}`} service={s.service} label={s.cta} variant={dark ? "white" : "primary"} className="mt-7 w-full" />
          </div>
        </Reveal>
      </div>

      <div className="mt-12 md:mt-16">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h3 className={cn("font-display text-xl font-bold md:text-2xl", dark ? "text-white" : "text-foreground")}>{s.galleryTitle}</h3>
        </div>
        <VideoGallery videos={videos} location={`vp_gallery_${s.group}`} tone={dark ? "dark" : "light"} />
      </div>
    </Section>
  );
}

export function VideoServicesIntro() {
  return (
    <section id="solutions" className="scroll-mt-20 bg-background pt-16 md:pt-24">
      <div className="container-main">
        <SectionHeader eyebrow="Our video solutions" title="Three formats. Each with a job to do." intro="Pick one, or combine them. Every video is scripted for your buyer and delivered ready to run as an ad." className="!mb-8" />
        <div className="grid gap-3 sm:grid-cols-3">
          {SERVICES.map((s) => (
            <LinkButton key={s.id} to={`#${s.id}`} variant="outline" className="!justify-between !rounded-2xl !px-5 !py-4 text-left" source={`vp_jump_${s.group}`}>
              <span className="flex items-center gap-3">
                <s.icon className="h-5 w-5 text-primary" /> {s.name}
              </span>
              <span className="text-xs font-semibold text-muted-foreground">{VIDEO_LIBRARY[s.group].length} videos</span>
            </LinkButton>
          ))}
        </div>
      </div>
    </section>
  );
}

export const HomeUgcSection = () => <ServiceSection s={SERVICES[0]} />;
export const StudioShootSection = () => <ServiceSection s={SERVICES[1]} />;
export const InfluencerVideoSection = () => <ServiceSection s={SERVICES[2]} />;

// ---------------------------------------------------------------------------
// 4. Process
// ---------------------------------------------------------------------------
const PROCESS = [
  { icon: ScanSearch, title: "Understand your brand & buyer", text: "Your product, your margins and who actually buys – plus what your competitors are running." },
  { icon: Target, title: "Pick the right format", text: "UGC, studio, influencer or a mix – chosen for your goal and budget, not ours." },
  { icon: Wand2, title: "Concepts, scripts & hooks", text: "Several angles and opening hooks per product. You approve every script before we shoot." },
  { icon: Clapperboard, title: "Production", text: "Creators, sets and shoots managed end-to-end by our team." },
  { icon: Layers, title: "Edit & deliver", text: "Edited, captioned, ad-ready files in the formats each platform needs." },
  { icon: LineChart, title: "Learn & improve", text: "We use ad performance to decide what to make next – more of what sells, less of what doesn't." },
];

export function VideoProcess() {
  return (
    <Section id="process">
      <SectionHeader eyebrow="How we work" title="Our video production process" intro="Six steps from first call to finished creatives – with performance feeding the next round." />
      <ol className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PROCESS.map((p, i) => (
          <Reveal key={p.title} delay={(i % 3) * 0.06}>
            <li className="relative h-full rounded-3xl border border-border bg-white p-6 md:p-7">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                  <p.icon className="h-5 w-5" />
                </span>
                <span className="font-display text-4xl font-extrabold text-primary/15">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-foreground">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// 5. Why choose us
// ---------------------------------------------------------------------------
const WHY_US = [
  { icon: Target, title: "Strategy-first production", text: "We start from your buyer and your numbers, then decide what to shoot." },
  { icon: LineChart, title: "We understand performance marketing", text: "Our team also runs Meta Ads – so videos are built the way ads need them." },
  { icon: Megaphone, title: "Made for ads and organic", text: "Hooks, pacing and formats that work in paid placements and on your own feed." },
  { icon: Layers, title: "Multiple creative formats", text: "UGC, studio and influencer content from one team, one brief." },
  { icon: BadgeCheck, title: "Brand-specific creative direction", text: "Your tone, your look, your customer – never a recycled template." },
  { icon: MessageSquareQuote, title: "Business outcomes over views", text: "We judge videos by orders, leads and cost per result – not just view counts." },
];

export function VideoWhyChooseUs() {
  return (
    <Section tone="dark" id="why-us">
      <SectionHeader tone="dark" eyebrow="Why HastagCreator" title="A production team that thinks like a growth team." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {WHY_US.map((w, i) => (
          <Reveal key={w.title} delay={(i % 3) * 0.06}>
            <FeatureCard tone="dark" icon={w.icon} title={w.title}>
              {w.text}
            </FeatureCard>
          </Reveal>
        ))}
      </div>
      <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <BookSessionButton source="vp_why_us" variant="white" />
        <LinkButton to="/meta-ads" variant="outline-light" source="vp_why_us_meta">
          See our Meta Ads service
        </LinkButton>
      </div>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// 6. Final CTA
// ---------------------------------------------------------------------------
export function VideoFinalCTA() {
  return (
    <FinalBookingCTA
      source="vp_final_cta"
      title="Let's create videos that make your brand impossible to ignore."
      text="Tell us about your product and goals. In a 1-on-1 session we'll recommend the right formats, creators and budget for your brand."
    />
  );
}

