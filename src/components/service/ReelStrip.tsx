import YouTubeReel from "@/components/video/YouTubeReel";
import type { LibraryVideo } from "@/data/videoLibrary";

/** Three real client videos side by side, used as the first picture on video pages. */
export default function ReelStrip({ videos, location }: { videos: LibraryVideo[]; location: string }) {
  return (
    <div className="grid grid-cols-3 gap-2.5 md:gap-4">
      {videos.slice(0, 3).map((v, i) => (
        <YouTubeReel key={v.id} video={v} compact priority autoPreview={i === 0} showCategory={false} location={location} />
      ))}
    </div>
  );
}
