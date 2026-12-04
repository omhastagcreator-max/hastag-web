import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Users, Star, Trophy, Globe, Mic, Smile, Radio, CalendarClock, ArrowRight, Clapperboard } from "lucide-react";
import { BookSessionButton } from "@/components/site/primitives";
import { ROUTES } from "@/config/launch";

// "11 Years of Experience" – redesigned (was a distorted two-column layout).
// Figures as supplied by the HastagCreator team (Dec 2026).
const stats = [
  { icon: CalendarClock, value: "11.9", unit: "Years", label: "Of experience", sub: "Building brands with creators" },
  { icon: Globe, value: "31", unit: "Crore", label: "Followers", sub: "Across 240+ social, meme & fan pages" },
  { icon: Users, value: "20,000+", unit: "", label: "Social media influencers", sub: "From all over India" },
  { icon: Star, value: "511+", unit: "", label: "Celebrities", sub: "Top-tier talent" },
  { icon: Trophy, value: "75", unit: "", label: "IPL players", sub: "Sports icons" },
  { icon: Clapperboard, value: "1,000", unit: "", label: "In-house UGC creators", sub: "Ready to shoot for your brand" },
];

const talent = [
  { icon: Mic, label: "Top singers", sub: "Music industry leaders" },
  { icon: Smile, label: "Top comedians", sub: "Viral entertainers" },
  { icon: Radio, label: "Top podcasters", sub: "Voice of the youth" },
];

const NetworkStats = () => {
  return (
    <section id="experience" className="relative overflow-hidden bg-primary py-16 text-white md:py-24">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-40 h-[480px] w-[480px] rounded-full bg-white/10 blur-3xl" />

      <div className="container-main relative">
        {/* Heading */}
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full bg-white/15 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white ring-1 ring-white/20">
            Get started with #Creator now
          </span>
          <h2 className="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl md:text-6xl">11.9 Years of Experience</h2>
          <p className="mt-4 text-base text-white/80 md:text-lg">Our existing network, ready to put your brand in front of the right audience.</p>
        </motion.div>

        {/* Numbers – equal-height cards on every screen size */}
        <div className="mt-10 grid grid-cols-2 gap-3 md:mt-14 md:grid-cols-3 md:gap-4 xl:grid-cols-6">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className={`flex h-full min-w-0 flex-col rounded-3xl bg-white/[0.09] p-5 ring-1 ring-white/15 md:p-6`}
            >
              <s.icon className="h-6 w-6 text-white/80" strokeWidth={1.75} />
              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-extrabold leading-none tracking-tight md:text-[2.75rem]">{s.value}</span>
                {s.unit && <span className="font-display text-lg font-bold text-white/85">{s.unit}</span>}
              </div>
              <div className="mt-3 text-xs font-bold uppercase tracking-[0.12em] text-white">{s.label}</div>
              <div className="mt-1 text-xs leading-snug text-white/65">{s.sub}</div>
            </motion.div>
          ))}
        </div>

        {/* Talent network + Google proof */}
        <div className="mt-3 grid gap-3 md:mt-4 md:gap-4 lg:grid-cols-[1.6fr_1fr]">
          <div className="rounded-3xl bg-black/15 p-5 ring-1 ring-white/10 md:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/60">Plus access to</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {talent.map((t) => (
                <div key={t.label} className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                    <t.icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold">{t.label}</div>
                    <div className="text-xs text-white/65">{t.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <figure className="flex items-center gap-4 rounded-3xl bg-white p-3 pr-5 text-foreground">
            <img
              src="/google-ranking-mumbai.jpg"
              alt="HastagCreator ranked #1 on Google for 'influencer marketing agency in Mumbai'"
              loading="lazy"
              className="h-20 w-28 shrink-0 rounded-2xl object-cover object-left-top"
            />
            <figcaption className="min-w-0">
              <div className="flex text-yellow-400" aria-label="5 out of 5 stars">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <div className="mt-1 text-sm font-bold">5.0 (36) on Google</div>
              <div className="text-xs text-muted-foreground">#1 for “influencer marketing agency in Mumbai”</div>
            </figcaption>
          </figure>
        </div>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <BookSessionButton source="network_stats" variant="white" />
          <Link
            to={ROUTES.video}
            onClick={() => window.scrollTo(0, 0)}
            className="inline-flex min-h-[52px] items-center gap-2 rounded-full px-6 text-sm font-bold text-white ring-1 ring-white/30 transition hover:bg-white/10"
          >
            See our work <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default NetworkStats;
