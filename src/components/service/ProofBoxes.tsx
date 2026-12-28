import { useState } from "react";
import { Maximize2, Star } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { META_CASE_STUDY, inrShort } from "@/data/caseStudies";
import { CLIENT_CHATS, CLIENT_REVIEWS, GOOGLE_RATING } from "@/data/clientReviews";

type Shot = { src: string; title: string; caption: string };

function Zoom({ shot, onClose }: { shot: Shot | null; onClose: () => void }) {
  return (
    <Dialog open={!!shot} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="z-[100] max-h-[92vh] w-[95vw] max-w-4xl overflow-auto p-4 md:p-6">
        <DialogTitle className="pr-8 text-base">{shot?.title}</DialogTitle>
        <DialogDescription>{shot?.caption}</DialogDescription>
        {shot && <img src={shot.src} alt={`${shot.title}: ${shot.caption}`} className="mx-auto max-h-[74vh] w-auto max-w-full rounded-xl bg-black/5" />}
      </DialogContent>
    </Dialog>
  );
}

function ShotGrid({ shots, onOpen }: { shots: Shot[]; onOpen: (s: Shot) => void }) {
  return (
    <div className="mt-5 grid grid-cols-2 gap-3">
      {shots.map((s) => (
        <button key={s.src} type="button" onClick={() => onOpen(s)} aria-label={`Open screenshot: ${s.title}, ${s.caption}`} className="group flex min-w-0 flex-col justify-start text-left">
          <span className="relative block w-full overflow-hidden rounded-xl border border-border bg-secondary">
            <img src={s.src} alt="" loading="lazy" width="1024" height="768" className="aspect-[4/3] w-full object-cover" />
            <span className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5 text-white">
              <Maximize2 className="h-3.5 w-3.5" />
            </span>
          </span>
          <span className="mt-2 block text-sm font-bold leading-tight text-foreground">{s.caption.split(", ")[0]}</span>
          <span className="mt-0.5 block text-xs font-semibold text-foreground/80">{s.caption.split(", ")[1]}</span>
          <span className="mt-0.5 block text-xs text-muted-foreground">{s.title.split(" · ")[1]}</span>
        </button>
      ))}
    </div>
  );
}

const { meta, store } = META_CASE_STUDY;
const metaShots: Shot[] = meta.map((m) => ({ src: m.screenshot, title: `Meta Ads · ${m.label}`, caption: `${m.purchases.toLocaleString("en-IN")} orders, ${inrShort(m.spend)} spent` }));
const storeShots: Shot[] = store.map((m) => ({ src: m.screenshot, title: `Shopify · ${m.label}`, caption: `${inrShort(m.totalSales)} sales, ${m.orders.toLocaleString("en-IN")} orders` }));

/** Real dashboard screenshots: Meta Ads in one box, Shopify in the other. */
export function DashboardProof() {
  const [zoom, setZoom] = useState<Shot | null>(null);
  const boxes = [
    { name: "Meta Ads", line: "Orders that came from ads", shots: metaShots },
    { name: "Shopify", line: "Total store sales, from all sources", shots: storeShots },
  ];
  return (
    <>
      <div className="grid gap-4 xl:grid-cols-2">
        {boxes.map((b) => (
          <div key={b.name} className="rounded-3xl border border-border bg-white p-5 md:p-6">
            <h3 className="font-display text-xl font-extrabold text-foreground">{b.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{b.line}</p>
            <ShotGrid shots={b.shots} onOpen={setZoom} />
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Tap a screenshot to see it in full. These are past results. Your results will depend on your product, price and market.</p>
      <Zoom shot={zoom} onClose={() => setZoom(null)} />
    </>
  );
}

const Stars = ({ n = 5 }: { n?: number }) => (
  <span className="flex text-amber-500" role="img" aria-label={`${n} out of 5 stars`}>
    {Array.from({ length: n }, (_, i) => (
      <Star key={i} className="h-4 w-4 fill-current" />
    ))}
  </span>
);

/** Google rating, written reviews (once added in src/data/clientReviews.ts) and real client reports. */
export function ClientReviews() {
  const [zoom, setZoom] = useState<Shot | null>(null);
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-display text-3xl font-extrabold text-foreground">{GOOGLE_RATING.score}</span>
        <Stars />
        <span className="text-sm font-semibold text-muted-foreground">{GOOGLE_RATING.count} reviews on Google</span>
      </div>

      {CLIENT_REVIEWS.length > 0 && (
        <ul className="mt-5 divide-y divide-border border-y border-border">
          {CLIENT_REVIEWS.map((r) => (
            <li key={`${r.name}-${r.business}`} className="py-5">
              <p className="text-[15px] leading-relaxed text-foreground">{r.text}</p>
              <div className="mt-3 flex items-center gap-3">
                <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {r.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                </span>
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {r.name} <span className="font-medium text-muted-foreground">· {r.business}</span>
                  </p>
                  <Stars n={r.rating} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {CLIENT_CHATS.map((c) => (
          <button
            key={c.brand}
            type="button"
            onClick={() => setZoom({ src: c.image, title: `${c.brand} · ${c.period}`, caption: `${c.result} ${c.detail}` })}
            className="group flex items-stretch gap-4 overflow-hidden rounded-3xl border border-border bg-white p-4 text-left transition-colors hover:border-primary/40"
          >
            <img src={c.image} alt="" loading="lazy" className="h-36 w-[76px] shrink-0 object-cover" />
            <span className="flex min-w-0 flex-col justify-center">
              <span className="text-sm font-bold text-foreground">{c.brand}</span>
              <span className="text-xs text-muted-foreground">{c.period}</span>
              <span className="mt-3 font-display text-lg font-extrabold leading-tight text-foreground">{c.result}</span>
              <span className="text-sm text-muted-foreground">{c.detail}</span>
              <span className="mt-2 text-xs font-bold text-primary group-hover:underline">See WhatsApp report</span>
            </span>
          </button>
        ))}
      </div>
      <Zoom shot={zoom} onClose={() => setZoom(null)} />
    </>
  );
}
