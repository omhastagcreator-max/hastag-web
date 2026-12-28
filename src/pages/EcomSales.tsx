import { ArrowDown, ArrowRight, Clapperboard, Megaphone, ShoppingBag, Store } from "lucide-react";
import { Link } from "react-router-dom";
import ServicePage, { Block } from "@/components/service/ServicePage";
import VideoGallery from "@/components/video/VideoGallery";
import { ECOM_PAGE } from "@/data/servicePages";
import { mixedLibrary } from "@/data/videoLibrary";

const PARTS = [
  { icon: Clapperboard, title: "Videos", text: "Get attention and build trust", to: "/video-production" },
  { icon: Megaphone, title: "Ads", text: "Reach people likely to buy", to: "/meta-ads" },
  { icon: Store, title: "Website", text: "Make ordering simple", to: "/web-development" },
];

/** Videos → Ads → Website → Orders */
function SalesPath() {
  return (
    <div className="rounded-3xl bg-charcoal p-5 text-white md:p-8">
      <ol className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
        {PARTS.map((p) => (
          <li key={p.title} className="flex min-w-0 flex-1 flex-col items-center gap-2 sm:flex-row">
            <Link to={p.to} onClick={() => window.scrollTo(0, 0)} className="flex w-full min-w-0 flex-1 items-center gap-4 rounded-2xl bg-white/10 p-4 transition-colors hover:bg-white/15 sm:h-44 sm:flex-col sm:items-start sm:justify-between sm:gap-0">
              <p.icon className="h-6 w-6 shrink-0 text-[#8fa3ff]" />
              <span>
                <span className="block font-display text-lg font-bold">{p.title}</span>
                <span className="mt-0.5 block text-sm leading-snug text-white/70">{p.text}</span>
              </span>
            </Link>
            <ArrowRight aria-hidden className="hidden h-5 w-5 shrink-0 text-white/50 sm:block" />
            <ArrowDown aria-hidden className="h-5 w-5 shrink-0 text-white/50 sm:hidden" />
          </li>
        ))}
        <li className="flex items-center gap-4 rounded-2xl bg-primary p-4 sm:h-44 sm:w-[24%] sm:flex-col sm:items-start sm:justify-between sm:gap-0">
          <ShoppingBag className="h-6 w-6 shrink-0" />
          <span>
            <span className="block font-display text-lg font-bold">Orders</span>
            <span className="mt-0.5 block text-sm leading-snug text-white/80">Tracked every day</span>
          </span>
        </li>
      </ol>
    </div>
  );
}

/** /ecom-sales – ads, videos and website together */
export default function EcomSales() {
  return (
    <ServicePage
      page={ECOM_PAGE}
      media={<SalesPath />}
      work={
        <Block id="our-work" title="Videos we have made for brands" intro="Tap any video to play it.">
          <VideoGallery videos={mixedLibrary(9)} location="ecom_gallery" />
        </Block>
      }
    />
  );
}
