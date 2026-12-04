import { useEffect, useId, useRef, useState } from "react";
import { Instagram, Play, Volume2, VolumeX, X } from "lucide-react";
import type { LibraryVideo } from "@/data/videoLibrary";
import { VIDEO_GROUPS } from "@/lib/videoCategories";
import { reportVisibility, setActiveVideo, unregister, useActiveVideo } from "@/lib/videoPlayback";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

const categoryLabel = (c: string) => VIDEO_GROUPS.find((g) => g.key === c)?.short || c;

/**
 * 640×480 thumbnail (~30 KB). For Shorts the real 9:16 frame sits in the centre, so a centred
 * object-cover crop shows exactly the video frame. (The vertical "oardefault" is 1080×1920 and
 * 100–200 KB – too heavy for a page with 20+ reels.) hqdefault always exists as a fallback.
 */
const thumb = (id: string, fallback = false) => `https://i.ytimg.com/vi/${id}/${fallback ? "hqdefault" : "sddefault"}.jpg`;

function embedUrl(id: string, mode: "preview" | "play") {
  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1", // never start with sound – browsers only allow muted autoplay anyway
    playsinline: "1",
    controls: mode === "play" ? "1" : "0",
    loop: "1",
    playlist: id, // required for loop to work on a single video
    rel: "0",
    modestbranding: "1",
    iv_load_policy: "3",
    enablejsapi: "1", // lets the unmute button talk to the player
    origin: typeof window !== "undefined" ? window.location.origin : "",
  });
  return `https://www.youtube-nocookie.com/embed/${id}?${params}`;
}

/** Instagram's own embed player (no muted autoplay or JS API, so Instagram reels only load on tap). */
const instagramEmbed = (id: string) => `https://www.instagram.com/reel/${id}/embed/`;

export interface YouTubeReelProps {
  video: LibraryVideo;
  /** Join the page-wide muted auto-preview (first visible reel plays silently). */
  autoPreview?: boolean;
  showCategory?: boolean;
  /** Load the thumbnail eagerly (above the fold). */
  priority?: boolean;
  /** Analytics: where on the site this reel lives. */
  location?: string;
  className?: string;
  /** Smaller type for dense layouts. */
  compact?: boolean;
}

export default function YouTubeReel({ video, autoPreview = false, showCategory = true, priority = false, location = "", className = "", compact = false }: YouTubeReelProps) {
  const key = useId();
  const ref = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const active = useActiveVideo();
  const mode = active?.key === key ? active.mode : null;
  const [thumbFallback, setThumbFallback] = useState(false);
  const [loadedMode, setLoadedMode] = useState<string | null>(null);
  const loaded = !!mode && loadedMode === mode;
  const [muted, setMuted] = useState(true);
  const isInstagram = video.platform === "instagram";
  const canPreview = autoPreview && !isInstagram;

  // Register with the coordinator so it knows when this reel is on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => reportVisibility(key, el, entry.intersectionRatio >= 0.7, canPreview), {
      threshold: [0, 0.7, 1],
    });
    io.observe(el);
    return () => {
      io.disconnect();
      unregister(key);
    };
  }, [key, canPreview]);

  // Reset per-iframe state whenever the iframe is (re)created.
  useEffect(() => {
    setMuted(true);
  }, [mode]);

  // Keep the mute icon in sync if the visitor uses YouTube's own controls.
  useEffect(() => {
    if (!mode) return;
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frameRef.current?.contentWindow) return;
      try {
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (data?.event === "infoDelivery" && typeof data.info?.muted === "boolean") setMuted(data.info.muted);
      } catch {
        /* not a YouTube message */
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [mode]);

  const command = (func: string, args: unknown[] = []) => {
    frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");
  };

  const onFrameLoad = () => {
    // Subscribe to player state updates (muted/volume) then reveal the video.
    frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: key }), "*");
    const m = mode;
    window.setTimeout(() => setLoadedMode(m), 350);
  };

  const play = () => {
    setActiveVideo({ key, mode: "play" });
    track("Video_Portfolio_Interaction", { action: "play", brand: video.brand, category: video.category, video_id: video.id, location });
  };

  const toggleMute = () => {
    if (muted) {
      command("unMute");
      command("setVolume", [100]);
      command("playVideo");
    } else command("mute");
    setMuted(!muted);
    track("Video_Portfolio_Interaction", { action: muted ? "unmute" : "mute", brand: video.brand, category: video.category, video_id: video.id, location });
  };

  const label = `${video.brand} – ${categoryLabel(video.category)} video`;

  return (
    <div
      ref={ref}
      className={cn(
        "group relative aspect-[9/16] overflow-hidden rounded-2xl bg-slate-900 ring-1 ring-black/5 shadow-[0_18px_40px_-22px_rgba(9,9,11,0.55)]",
        className,
      )}
    >
      {/* Thumbnail – always present underneath, so there's never a black flash.
          Instagram has no stable public thumbnail URL, so its reels get a branded cover. */}
      {isInstagram ? (
        <div aria-hidden className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#feda75] via-[#d62976] to-[#4f5bd5]">
          <Instagram className="h-10 w-10 text-white/90" strokeWidth={1.5} />
          <span className="mt-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/85">Instagram reel</span>
        </div>
      ) : (
      <img
        src={thumb(video.id, thumbFallback)}
        onError={() => setThumbFallback(true)}
        alt=""
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={cn("absolute inset-0 h-full w-full object-cover transition-transform duration-700", !mode && "group-hover:scale-[1.04]")}
      />
      )}

      {mode && isInstagram && (
        <iframe
          key="ig"
          src={instagramEmbed(video.id)}
          title={label}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          scrolling="no"
          onLoad={() => setLoadedMode(mode)}
          className={cn("absolute inset-0 h-full w-full border-0 bg-white transition-opacity duration-500", loaded ? "opacity-100" : "opacity-0")}
        />
      )}

      {mode && !isInstagram && (
        <iframe
          ref={frameRef}
          key={mode}
          src={embedUrl(video.id, mode)}
          title={label}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          onLoad={onFrameLoad}
          className={cn(
            "absolute inset-0 h-full w-full border-0 transition-opacity duration-500",
            loaded ? "opacity-100" : "opacity-0",
            mode === "preview" && "pointer-events-none",
          )}
        />
      )}

      {/* Idle / preview: the whole card is one big play button */}
      {mode !== "play" && (
        <button type="button" onClick={play} aria-label={`Play ${label}`} className="absolute inset-0 z-10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/60 rounded-2xl">
          <span
            className={cn(
              "flex items-center justify-center rounded-full bg-white/95 text-primary shadow-xl transition-all duration-300 group-hover:scale-110",
              compact ? "h-11 w-11" : "h-14 w-14",
              mode === "preview" && loaded && "opacity-0 group-hover:opacity-100",
            )}
          >
            <Play className={cn("translate-x-[1px] fill-current", compact ? "h-4 w-4" : "h-5 w-5")} />
          </span>
        </button>
      )}

      {/* Playing: visible sound + close controls (YouTube's own controls stay usable) */}
      {mode === "play" && (
        <div className="absolute top-2.5 right-2.5 z-20 flex gap-1.5">
          {!isInstagram && (
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Unmute video" : "Mute video"}
            className={cn(
              "flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold backdrop-blur-md transition",
              muted ? "bg-white text-foreground shadow-lg" : "bg-black/55 text-white",
            )}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            {muted && <span>Tap for sound</span>}
          </button>
          )}
          <button
            type="button"
            onClick={() => setActiveVideo(null)}
            aria-label="Stop video"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Brand + format label */}
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/35 to-transparent transition-opacity duration-300",
          compact ? "p-3 pt-10" : "p-4 pt-14",
          mode === "play" && "opacity-0",
        )}
      >
        {showCategory && (
          <span className="mb-1.5 inline-block rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/90 backdrop-blur">
            {categoryLabel(video.category)}
          </span>
        )}
        <div className={cn("font-display font-extrabold leading-tight text-white", compact ? "text-sm" : "text-base")}>{video.brand}</div>
      </div>
    </div>
  );
}
