import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useEffect } from "react";
import { X, Check } from "lucide-react";
import TrustedBrands from "@/components/TrustedBrands";
import { ALL_LIBRARY_VIDEOS } from "@/data/videoLibrary";
import { Section, Reveal } from "@/components/site/primitives";
import {
  VideoProductionHero,
  WhyVideoMatters,
  VideoServicesIntro,
  HomeUgcSection,
  StudioShootSection,
  InfluencerVideoSection,
  VideoProcess,
  VideoWhyChooseUs,
  VideoFinalCTA,
} from "@/components/landing/VideoProductionSections";

/**
 * Fallback portfolio used by the CMS video blocks when /admin → Videos is empty.
 * Previously stock Pexels clips with made-up view counts; now the real client videos
 * from the Video Library sheet (see src/data/videoLibrary.ts).
 */
export const fallbackVideos = ALL_LIBRARY_VIDEOS.map((v, i) => ({
  id: 900 + i,
  title: v.brand,
  views: "",
  duration: "",
  category: v.category,
  video_url: v.url,
}));

/**
 * Video production page – served at /video-production (and the original /influencer-ugc).
 * Upgraded from the original "Content That Sells" page: same "old way vs our way" message,
 * now with the full service breakdown and the real portfolio from the Video Library sheet.
 */
export default function InfluencerUGC() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 overflow-x-hidden">
        <VideoProductionHero />
        <TrustedBrands />
        <WhyVideoMatters />

        {/* Kept from the original page: why our videos are different */}
        <Section>
          <Reveal>
            <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-border bg-white md:grid-cols-2">
              <div className="bg-red-500/[0.04] p-8 md:p-10">
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-red-500">The old way</span>
                <h3 className="mt-2 font-display text-2xl font-extrabold">Trends & views</h3>
                <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
                  {["Chasing the latest trend", "Success measured in views and likes", "One video, one shot, hope it works"].map((t) => (
                    <li key={t} className="flex gap-2.5">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-red-500" /> {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-border bg-emerald-500/[0.05] p-8 md:border-l md:border-t-0 md:p-10">
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-600">Our way</span>
                <h3 className="mt-2 font-display text-2xl font-extrabold">Sales scripts</h3>
                <ul className="mt-5 space-y-3 text-sm font-medium text-foreground">
                  {["Hooks written for your buyer's real objections", "Success measured in orders and cost per purchase", "Multiple angles tested, winners scaled"].map((t) => (
                    <li key={t} className="flex gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </Section>

        <VideoServicesIntro />
        <HomeUgcSection />
        <StudioShootSection />
        <InfluencerVideoSection />
        <VideoProcess />
        <VideoWhyChooseUs />
        <VideoFinalCTA />
      </main>
      <Footer />
    </div>
  );
}
