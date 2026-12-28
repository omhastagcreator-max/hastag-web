import { ShieldCheck, Star, Truck } from "lucide-react";
import ServicePage from "@/components/service/ServicePage";
import { WEBSITE_PAGE } from "@/data/servicePages";

const NOTES = [
  { n: 1, title: "Clear photo first", text: "Buyers see the product at once." },
  { n: 2, title: "Price is easy to find", text: "No searching, no confusion." },
  { n: 3, title: "One big Buy Now button", text: "The next step is always clear." },
  { n: 4, title: "Trust details below", text: "Delivery, returns and safe payment." },
];

const Dot = ({ n, className = "" }: { n: number; className?: string }) => (
  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white ring-4 ring-primary/15 ${className}`}>{n}</span>
);

/** A sample product page with notes. "Your Product" is a placeholder, not a client. */
function StoreExample() {
  return (
    <figure className="grid items-center gap-8 rounded-3xl bg-secondary p-6 sm:grid-cols-[230px_1fr] md:p-10">
      <div aria-hidden className="mx-auto w-[230px] rounded-[2rem] border-[6px] border-charcoal bg-white p-3 shadow-xl">
        <div className="relative h-40 rounded-2xl bg-gradient-to-br from-primary/15 to-primary/30">
          <div className="absolute bottom-4 left-1/2 h-24 w-14 -translate-x-1/2 rounded-xl bg-primary" />
          <div className="absolute bottom-[7rem] left-1/2 h-5 w-7 -translate-x-1/2 rounded-t-md bg-charcoal" />
          <Dot n={1} className="absolute right-2 top-2" />
        </div>
        <p className="mt-3 text-sm font-bold text-foreground">Your Product</p>
        <div className="mt-1 flex gap-0.5 text-amber-500">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star key={s} className="h-3 w-3 fill-current" />
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-display text-xl font-extrabold text-foreground">₹799</span>
          <Dot n={2} />
        </div>
        <div className="relative mt-3 rounded-full bg-primary py-2.5 text-center text-sm font-bold text-white">
          Buy Now <Dot n={3} className="absolute -right-2 -top-3 ring-white" />
        </div>
        <div className="mt-3 flex items-center justify-between text-[10px] font-semibold text-muted-foreground">
          <span className="flex items-center gap-1"><Truck className="h-3 w-3" /> Fast delivery</span>
          <span className="flex items-center gap-1"><ShieldCheck className="h-3 w-3" /> Safe pay</span>
          <Dot n={4} />
        </div>
      </div>
      <figcaption>
        <p className="font-display text-lg font-bold text-foreground">What a good product page does</p>
        <ol className="mt-4 space-y-4">
          {NOTES.map((x) => (
            <li key={x.n} className="flex gap-3.5">
              <Dot n={x.n} />
              <p className="text-[15px] leading-snug text-muted-foreground">
                <span className="block font-bold text-foreground">{x.title}</span> {x.text}
              </p>
            </li>
          ))}
        </ol>
      </figcaption>
    </figure>
  );
}

/** /web-development */
export default function WebDevelopment() {
  return <ServicePage page={WEBSITE_PAGE} media={<StoreExample />} />;
}
