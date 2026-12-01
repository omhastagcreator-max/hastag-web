import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useEffect } from "react";
import { Play, Presentation, Users } from "lucide-react";
import { VIDEO_GROUPS } from "@/lib/videoCategories";
import { VIDEO_LIBRARY } from "@/data/videoLibrary";
import VideoGallery from "@/components/video/VideoGallery";
import { useBooking } from "@/components/BookingProvider";

/**
 * The original /influencer-ugc page, shown while NEW_SERVICE_PAGES is off (src/config/launch.ts).
 * Same design as before; the only change is the videos: the stock placeholder clips are replaced
 * by the real client videos from the Video Library sheet (src/data/videoLibrary.ts).
 */
export default function InfluencerUGCLegacy() {
  const { openBooking } = useBooking();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "High-Converting UGC & Influencer Ads | HastagCreator";
  }, []);

  return (
    <div className="min-h-screen flex flex-col pt-20 bg-background">
      <Navbar />

      <main className="flex-1 overflow-x-hidden">
        {/* Simplified Hero Section */}
        <div className="bg-muted/20 border-b border-border/50 pt-16 pb-12 md:pt-24 md:pb-20">
           <div className="container-main text-center px-4">
              <span className="bg-primary/10 text-primary px-4 py-2 rounded-full text-xs font-black tracking-widest uppercase mb-6 inline-flex items-center gap-2">
                 <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                 Content That Sells
              </span>
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight mb-6 max-w-4xl mx-auto leading-tight">
                Stop Blending In. <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">Start Converting.</span>
              </h1>
              <p className="text-muted-foreground font-medium text-lg max-w-2xl mx-auto">
                 We script and produce short-form video ads specifically engineered for Meta & Google conversions.
              </p>
           </div>
        </div>

        {/* Simplified Philosophy vs Mechanism */}
        <div className="py-20 bg-background">
           <div className="container-main px-4 max-w-5xl">
              <div className="bg-card border border-border/50 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
                 <div className="flex-1 p-10 flex flex-col items-center justify-center text-center bg-red-500/5">
                    <span className="text-red-500 font-black uppercase text-xs mb-3 block tracking-widest">Old Way</span>
                    <h3 className="text-2xl font-black mb-2">Trends & Views</h3>
                    <p className="text-sm text-muted-foreground">High reach, zero actual purchases.</p>
                 </div>
                 <div className="flex-1 p-10 flex flex-col items-center justify-center text-center bg-emerald-500/5 border-t md:border-t-0 md:border-l border-border/50">
                    <span className="text-emerald-500 font-black uppercase text-xs mb-3 block tracking-widest">Our Way</span>
                    <h3 className="text-2xl font-black mb-2">Sales Scripts</h3>
                    <p className="text-sm text-muted-foreground">Psychological hooks built to drive ROI.</p>
                 </div>
              </div>
           </div>
        </div>

        {/* Real client videos, one row per format */}
        <div className="py-16 md:py-24 space-y-20 bg-secondary/10 border-t border-border/50">
          {VIDEO_GROUPS.map((group, gi) => {
            const Icon = [Play, Presentation, Users][gi] || Play;
            const list = VIDEO_LIBRARY[group.key];
            if (!list.length) return null;
            return (
              <section key={group.key} id={group.key}>
                <div className="container-main px-4">
                  <div className="mb-8">
                    <h2 className="text-2xl md:text-4xl font-black tracking-tight flex items-center gap-3">
                      <Icon className={["text-primary", "text-orange-500", "text-purple-500"][gi]} /> {group.label}
                    </h2>
                    <p className="text-muted-foreground mt-2 max-w-2xl">{group.description}</p>
                  </div>
                  <VideoGallery videos={list} location={`ugc_page_${group.key}`} />
                </div>
              </section>
            );
          })}
        </div>

        {/* Simple CTA Bottom */}
        <div className="container-main px-4 pb-24 text-center mt-24">
           <div className="bg-card border border-border/50 rounded-3xl p-10 md:p-16 max-w-3xl mx-auto shadow-2xl relative overflow-hidden">
              <h2 className="text-3xl md:text-5xl font-black mb-6">Need Winning Creatives?</h2>
              <p className="text-muted-foreground mb-10 text-lg">Talk to our scriptwriters and growth experts.</p>
              <button
                onClick={() => openBooking({ source: "ugc_page_bottom" })}
                className="bg-primary text-primary-foreground font-black px-10 py-5 rounded-full shadow-xl hover:-translate-y-1 transition-all text-lg tracking-widest uppercase"
              >
                Book Strategy Call
              </button>
           </div>
        </div>

      </main>
      <Footer />
    </div>
  );
}
