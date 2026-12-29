import { Maximize2, Star } from "lucide-react";
import { GOOGLE_RATING } from "@/data/clientReviews";

const SRC = "/google-ranking-mumbai.jpg";

/** The Google search screenshot in its own block. Phones show the listing up close; tap opens the full image. */
const GoogleRanking = () => (
  <section id="google-ranking" className="scroll-mt-24 bg-background py-16 md:py-24">
    <div className="container-main">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <h2 className="max-w-2xl text-balance font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-foreground md:text-5xl">
          #1 on Google for <span className="text-primary">“influencer marketing agency in Mumbai”</span>
        </h2>
        <div className="flex shrink-0 items-center gap-3">
          <span className="font-display text-4xl font-extrabold text-foreground">{GOOGLE_RATING.score}</span>
          <div>
            <div className="flex text-amber-500" role="img" aria-label="5 out of 5 stars">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="mt-1 text-sm font-semibold text-muted-foreground">{GOOGLE_RATING.count} Google reviews</p>
          </div>
        </div>
      </div>
      <a
        href={SRC}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open the full Google search screenshot"
        className="relative mt-8 block overflow-hidden rounded-3xl border border-border bg-white shadow-[0_30px_70px_-40px_rgba(9,9,11,0.45)] md:mt-10"
      >
        <img
          src={SRC}
          alt="Google search for influencer marketing agency in Mumbai, with Hastag Creator listed first and rated 5.0 from 36 reviews"
          width="1600"
          height="974"
          loading="lazy"
          className="h-[440px] w-full object-cover object-[21%_0] sm:h-auto"
        />
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-2 text-xs font-bold text-white sm:hidden">
          <Maximize2 className="h-3.5 w-3.5" /> See full image
        </span>
      </a>
    </div>
  </section>
);

export default GoogleRanking;
