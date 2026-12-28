import ServicePage, { Block } from "@/components/service/ServicePage";
import ReelStrip from "@/components/service/ReelStrip";
import VideoGallery from "@/components/video/VideoGallery";
import { usePageViewEvent } from "@/components/site/primitives";
import { VIDEO_PAGE } from "@/data/servicePages";
import { ALL_LIBRARY_VIDEOS, HOME_UGC_VIDEOS, STUDIO_SHOOT_VIDEOS, INFLUENCER_REEL_VIDEOS, mixedLibrary } from "@/data/videoLibrary";

/**
 * Fallback portfolio used by the CMS video blocks when /admin → Videos is empty:
 * the real client videos from the Video Library sheet (see src/data/videoLibrary.ts).
 */
export const fallbackVideos = ALL_LIBRARY_VIDEOS.map((v, i) => ({
  id: 900 + i,
  title: v.brand,
  views: "",
  duration: "",
  category: v.category,
  video_url: v.url,
}));

// ids are linked from the menu, footer and homepage – keep them
const FORMATS = [
  { id: "home-ugc", title: "Home style videos", text: "Real people using your product at home. It feels like advice from a friend, not an ad.", videos: HOME_UGC_VIDEOS },
  { id: "studio-shoot", title: "Studio videos", text: "Clean, premium videos that show every detail of your product.", videos: STUDIO_SHOOT_VIDEOS },
  { id: "influencer-videos", title: "Influencer videos", text: "Known creators show your product to people who already follow and trust them.", videos: INFLUENCER_REEL_VIDEOS },
];

/** /video-production (and the old /influencer-ugc) */
export default function InfluencerUGC() {
  usePageViewEvent("Video_Service_Page_View", "video-production");
  return (
    <ServicePage
      page={VIDEO_PAGE}
      media={<ReelStrip videos={mixedLibrary(3)} location="vp_hero" />}
      work={FORMATS.map((f) => (
        <Block key={f.id} id={f.id} title={f.title} intro={f.text}>
          <VideoGallery videos={f.videos} location={`vp_gallery_${f.id}`} />
        </Block>
      ))}
    />
  );
}
