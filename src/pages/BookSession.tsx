import { useSearchParams } from "react-router-dom";
import StrategyQuestionnaire from "@/components/booking/StrategyQuestionnaire";
import BookingAside from "@/components/booking/BookingAside";
import type { BookingServiceId } from "@/components/BookingProvider";

const SERVICES: BookingServiceId[] = ["ugc", "studio", "influencer", "meta", "combo", "unsure"];

/**
 * /book-session – the ₹99 strategy-session questionnaire as a full page
 * (for ads, WhatsApp and email links). /book-session?service=meta pre-selects a service.
 */
export default function BookSession() {
  const [params] = useSearchParams();
  const requested = params.get("service") as BookingServiceId | null;
  const service = requested && SERVICES.includes(requested) ? requested : undefined;
  const source = params.get("utm_source") ? `book_page_${params.get("utm_source")}` : "book_page";

  return (
    <section className="bg-secondary/50 pb-16 pt-28 md:pb-24 md:pt-36">
      <div className="container-main">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] bg-background shadow-[0_40px_80px_-40px_rgba(9,9,11,0.35)] ring-1 ring-border lg:grid-cols-[0.9fr_1.5fr]">
          <div className="hidden lg:block">
            <BookingAside />
          </div>
          <div className="px-5 py-8 sm:px-8 md:px-10 md:py-10">
            <StrategyQuestionnaire initialService={service} source={source} />
          </div>
        </div>
      </div>
    </section>
  );
}
