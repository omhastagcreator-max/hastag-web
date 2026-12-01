import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import YouTubeReel from "./YouTubeReel";
import type { LibraryVideo } from "@/data/videoLibrary";
import { VIDEO_LIBRARY } from "@/data/videoLibrary";
import { VIDEO_GROUPS, type VideoGroup } from "@/lib/videoCategories";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

interface VideoGalleryProps {
  videos: LibraryVideo[];
  /** Analytics location label */
  location: string;
  autoPreview?: boolean;
  showCategory?: boolean;
  /** "dark" = arrows styled for dark backgrounds */
  tone?: "light" | "dark";
  className?: string;
}

/**
 * Swipe-friendly reel carousel (native scroll-snap – works with touch, trackpad and keyboard),
 * with arrow buttons on larger screens. Only thumbnails are loaded; see YouTubeReel.
 */
export default function VideoGallery({ videos, location, autoPreview = true, showCategory = false, tone = "light", className = "" }: VideoGalleryProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    update();
    const el = scroller.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update, videos]);

  const scrollBy = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
    track("Video_Portfolio_Interaction", { action: dir > 0 ? "next" : "previous", location });
  };

  const arrow = cn(
    "hidden md:flex h-11 w-11 items-center justify-center rounded-full border transition disabled:opacity-30 disabled:pointer-events-none",
    tone === "dark" ? "border-white/20 text-white hover:bg-white hover:text-foreground" : "border-border bg-white text-foreground hover:border-primary hover:bg-primary hover:text-white",
  );

  return (
    <div className={cn("relative", className)}>
      <div
        ref={scroller}
        role="list"
        aria-label="Video portfolio"
        className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-2 md:mx-0 md:gap-4 md:scroll-px-0 md:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {videos.map((v, i) => (
          <div key={`${v.id}-${i}`} role="listitem" className="w-[62vw] max-w-[260px] shrink-0 snap-start sm:w-[38vw] md:w-[220px] lg:w-[232px]">
            <YouTubeReel video={v} autoPreview={autoPreview} showCategory={showCategory} location={location} />
          </div>
        ))}
      </div>
      {videos.length > 3 && (
        <div className="mt-5 flex items-center justify-between gap-4">
          <p className={cn("text-xs font-semibold", tone === "dark" ? "text-white/55" : "text-muted-foreground")}>
            {videos.length} videos · <span className="md:hidden">swipe to see more</span>
            <span className="hidden md:inline">tap any video to play</span>
          </p>
          <div className="flex gap-2">
            <button type="button" aria-label="Previous videos" className={arrow} disabled={edge.start} onClick={() => scrollBy(-1)}>
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" aria-label="Next videos" className={arrow} disabled={edge.end} onClick={() => scrollBy(1)}>
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Portfolio with a tab per format (used on the homepage). */
export function VideoPortfolioTabs({ location, initial = "ugc" }: { location: string; initial?: VideoGroup }) {
  const [tab, setTab] = useState<VideoGroup>(initial);
  const groups = VIDEO_GROUPS.filter((g) => VIDEO_LIBRARY[g.key].length);
  return (
    <div>
      <div role="tablist" aria-label="Video formats" className="-mx-5 mb-6 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {groups.map((g) => (
          <button
            key={g.key}
            role="tab"
            type="button"
            aria-selected={tab === g.key}
            onClick={() => {
              setTab(g.key);
              track("Video_Portfolio_Interaction", { action: "filter", category: g.key, location });
            }}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition",
              tab === g.key ? "border-primary bg-primary text-primary-foreground" : "border-border bg-white text-foreground/75 hover:border-primary/40 hover:text-foreground",
            )}
          >
            {g.label} <span className="ml-1 opacity-60">{VIDEO_LIBRARY[g.key].length}</span>
          </button>
        ))}
      </div>
      <VideoGallery key={tab} videos={VIDEO_LIBRARY[tab]} location={`${location}_${tab}`} />
    </div>
  );
}
