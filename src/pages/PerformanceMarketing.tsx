import ServicePage from "@/components/service/ServicePage";
import { usePageViewEvent } from "@/components/site/primitives";
import { META_CASE_STUDY, inr } from "@/data/caseStudies";
import { META_PAGE } from "@/data/servicePages";

const periods = META_CASE_STUDY.meta;
const max = Math.max(...periods.map((p) => p.purchases));
const last = periods[periods.length - 1];

/** Orders per period, straight from the Meta Ads screenshots further down the page. */
function OrdersChart() {
  return (
    <figure className="rounded-3xl bg-charcoal p-5 text-white md:p-8">
      <figcaption className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-white/70">Orders from Meta Ads, one client account</p>
          <p className="mt-1 font-display text-3xl font-extrabold md:text-4xl">
            {periods[0].purchases.toLocaleString("en-IN")} to {last.purchases.toLocaleString("en-IN")}
          </p>
        </div>
        <p className="text-sm text-white/70">
          Cost per order, latest period: <span className="font-bold text-white">{inr(last.spend / last.purchases)}</span>
        </p>
      </figcaption>
      <ol className="mt-7 grid grid-cols-4 items-end gap-3 md:gap-5">
        {periods.map((p) => (
          <li key={p.label} className="min-w-0 text-center">
            <span className="text-sm font-bold md:text-base">{p.purchases.toLocaleString("en-IN")}</span>
            <span aria-hidden className="mt-2 block w-full rounded-t-lg bg-primary" style={{ height: `${Math.round((p.purchases / max) * 150)}px` }} />
            <span className="mt-2 block text-[11px] leading-tight text-white/70 md:text-xs">{p.label.replace(/, 20\d\d/g, "")}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

/** /meta-ads (and the old /performance-marketing) */
export default function PerformanceMarketing() {
  usePageViewEvent("Meta_Ads_Page_View", "meta-ads");
  return <ServicePage page={META_PAGE} media={<OrdersChart />} />;
}
