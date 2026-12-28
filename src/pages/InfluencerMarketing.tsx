import ServicePage, { Block } from "@/components/service/ServicePage";
import VideoGallery from "@/components/video/VideoGallery";
import { INFLUENCER_PAGE } from "@/data/servicePages";
import { INFLUENCER_REEL_VIDEOS } from "@/data/videoLibrary";

const NETWORK = [
  { value: "20,000+", label: "creators across India", big: true },
  { value: "31 Cr+", label: "reach on meme and social pages", big: true },
  { value: "511+", label: "celebrities" },
  { value: "75+", label: "IPL and sports icons" },
];

function Network() {
  return (
    <dl className="grid grid-cols-2 gap-2.5 md:gap-3">
      {NETWORK.map((n) => (
        <div key={n.value} className={`flex flex-col-reverse justify-end rounded-3xl p-5 md:p-7 ${n.big ? "bg-primary text-white" : "bg-charcoal text-white"}`}>
          <dt className="mt-2 text-sm leading-snug text-white/80">{n.label}</dt>
          <dd className="font-display text-3xl font-extrabold tracking-tight md:text-5xl">{n.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** /influencer-marketing */
export default function InfluencerMarketing() {
  return (
    <ServicePage
      page={INFLUENCER_PAGE}
      media={<Network />}
      work={
        <Block id="our-work" title="Influencer videos we have made" intro="Tap any video to play it.">
          <VideoGallery videos={INFLUENCER_REEL_VIDEOS} location="influencer_gallery" />
        </Block>
      }
    />
  );
}
