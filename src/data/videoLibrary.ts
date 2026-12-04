/**
 * HastagCreator video library – imported from the "Video Library" Google Sheet
 * (docs.google.com/spreadsheets/d/1ZtFszZGRJiOK6NouUn8dfNuqN6K73kCF0mdOCrArRwA).
 *
 * Tabs → categories:
 *   "Home Ugc"        → ugc         (11 videos)
 *   "Studio Shoot"    → studio      (17 videos – 16 YouTube + 1 Instagram)
 *   "Influencer Reel" → influencer  (6 videos – 2 YouTube + 4 Instagram)
 *
 * Brand names and URLs are copied exactly as they appear in the sheet (trailing spaces trimmed).
 * The sheet has no brand for the Instagram rows, so those show the account that posted the reel.
 * Every video was checked as public + embeddable (YouTube oEmbed / Instagram embed) on 4 Dec 2026.
 * To add a video: add a row here with the brand and the YouTube (Shorts) or Instagram reel link.
 */
import type { VideoGroup } from "@/lib/videoCategories";

export interface LibraryVideo {
  /** YouTube video id or Instagram reel shortcode (parsed from the URL) */
  id: string;
  platform: "youtube" | "instagram";
  brand: string;
  url: string;
  category: VideoGroup;
}

const row = (category: VideoGroup, brand: string, url: string): LibraryVideo => ({
  id: youTubeId(url) || instagramId(url) || url,
  platform: youTubeId(url) ? "youtube" : "instagram",
  brand,
  url,
  category,
});

/** Accepts youtube.com/shorts/ID, youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID */
export function youTubeId(url: string): string | null {
  const m = url.match(/(?:youtube(?:-nocookie)?\.com\/(?:shorts\/|watch\?(?:.*&)?v=|embed\/|live\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}

/** Accepts instagram.com/reel/CODE, /reels/CODE, /p/CODE (query string ignored) */
export function instagramId(url: string): string | null {
  const m = url.match(/instagram\.com\/(?:reels?|p)\/([\w-]+)/);
  return m ? m[1] : null;
}

export const HOME_UGC_VIDEOS: LibraryVideo[] = [
  row("ugc", "Metago", "https://www.youtube.com/shorts/xCLeUz6p9A8"),
  row("ugc", "9 Sip Coffee", "https://www.youtube.com/shorts/2XakrkF8lGc"),
  row("ugc", "Sahyadri Pearls", "https://www.youtube.com/shorts/B0aMAI1HIyE"),
  row("ugc", "Puerly Farms", "https://www.youtube.com/shorts/ObSsu66HwYQ"),
  row("ugc", "Early Flux", "https://www.youtube.com/shorts/F9crAJR0iM8"),
  row("ugc", "Ojavio", "https://www.youtube.com/shorts/M6HJSxhyA2g"),
  row("ugc", "Oudfy", "https://www.youtube.com/shorts/x_hauXany5g"),
  row("ugc", "Koshnika", "https://www.youtube.com/shorts/Thibt6g54Jg"),
  row("ugc", "Silvique", "https://www.youtube.com/shorts/4Nc2z-0SxoU"),
  row("ugc", "9 Sip Coffee", "https://www.youtube.com/shorts/pdRbbvgADGM"),
  row("ugc", "Tridosh", "https://www.youtube.com/shorts/UbROoMqLQU4"),
];

export const STUDIO_SHOOT_VIDEOS: LibraryVideo[] = [
  row("studio", "Dhobi Xpress", "https://www.youtube.com/shorts/NZXSEqaSTQA"),
  row("studio", "Metago", "https://www.youtube.com/shorts/gbJbaV4vHcM"),
  row("studio", "Bnc", "https://www.youtube.com/shorts/baP5LKtMJG8"),
  row("studio", "Silvique", "https://www.youtube.com/shorts/jusCpTK2NLA"),
  row("studio", "Tridosh", "https://www.youtube.com/shorts/2mlxMSl84b8"),
  row("studio", "Woodywish", "https://www.youtube.com/shorts/lm12ER3qs7U"),
  row("studio", "RR Clothing", "https://www.youtube.com/shorts/hO1WmG_zx94"),
  row("studio", "Metago", "https://www.youtube.com/shorts/EC0NVewbcSs"),
  row("studio", "Sroja", "https://www.youtube.com/shorts/cXTqRB9qlGM"),
  row("studio", "Dhobi Xpress", "https://www.youtube.com/shorts/RfnR2m_Iq4Y"),
  row("studio", "@officialhastagcreator", "https://www.instagram.com/reel/DObE5OcCHw8/"),
  row("studio", "Sroja", "https://www.youtube.com/shorts/1I3CMsicpwk"),
  row("studio", "Sroja", "https://www.youtube.com/shorts/y4O3NXyGnEk"),
  row("studio", "Motocasa", "https://www.youtube.com/shorts/DYp7p-baWnA"),
  row("studio", "Motocasa", "https://www.youtube.com/shorts/CJFZOF81eEg"),
  row("studio", "Delicate Darling", "https://www.youtube.com/shorts/BidaJw5xyq0"),
  row("studio", "Delicate Darling", "https://www.youtube.com/shorts/WFlhD_pyugU"),
];

export const INFLUENCER_REEL_VIDEOS: LibraryVideo[] = [
  row("influencer", "Jio", "https://www.youtube.com/shorts/J8mfQwuvMiM"),
  row("influencer", "Bnc Salon", "https://www.youtube.com/shorts/k9E4nLw-TG8"),
  row("influencer", "@rahulmalodiaofficial", "https://www.instagram.com/reel/C4IUldmhYvt/"),
  row("influencer", "@officialhastagcreator", "https://www.instagram.com/reel/DZUIvg8AIjV/"),
  row("influencer", "@filmyrasta", "https://www.instagram.com/reel/DKWShPIveOZ/"),
  row("influencer", "@officialhastagcreator", "https://www.instagram.com/reel/DZUJ8yruB3I/"),
];

export const VIDEO_LIBRARY: Record<VideoGroup, LibraryVideo[]> = {
  ugc: HOME_UGC_VIDEOS,
  studio: STUDIO_SHOOT_VIDEOS,
  influencer: INFLUENCER_REEL_VIDEOS,
};

export const ALL_LIBRARY_VIDEOS: LibraryVideo[] = [...HOME_UGC_VIDEOS, ...STUDIO_SHOOT_VIDEOS, ...INFLUENCER_REEL_VIDEOS];

/** Interleave categories so a mixed reel shows variety (UGC, studio, influencer, UGC, …). */
export function mixedLibrary(limit = ALL_LIBRARY_VIDEOS.length): LibraryVideo[] {
  const lists = [HOME_UGC_VIDEOS, STUDIO_SHOOT_VIDEOS, INFLUENCER_REEL_VIDEOS].map((l) => [...l]);
  const out: LibraryVideo[] = [];
  while (out.length < limit && lists.some((l) => l.length)) {
    for (const l of lists) {
      const v = l.shift();
      if (v && out.length < limit) out.push(v);
    }
  }
  return out;
}
