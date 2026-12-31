import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useBooking } from "./BookingProvider";
import StrategyQuestionnaire from "./booking/StrategyQuestionnaire";
import BookingAside from "./booking/BookingAside";

/**
 * Site-wide ₹99 strategy-session questionnaire (opened by every "Book Your Strategy Session" CTA).
 * The same questionnaire is also available as a full page at /book-session.
 */
export default function BookingModal() {
  const { isOpen, options, closeBooking } = useBooking();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeBooking()}>
      <DialogContent className="flex max-h-[94dvh] w-[calc(100%-1rem)] max-w-5xl gap-0 overflow-hidden rounded-3xl border-0 p-0 sm:rounded-3xl">
        <DialogTitle className="sr-only">Book your strategy session</DialogTitle>
        <DialogDescription className="sr-only">A short questionnaire to reserve a ₹99 strategy session with HastagCreator.</DialogDescription>
        <div className="hidden w-[38%] shrink-0 lg:block">
          <BookingAside />
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain bg-background px-5 pb-6 pt-12 sm:px-8 md:px-10 md:pt-10">
          {isOpen && <StrategyQuestionnaire initialService={options.service} source={options.source} plan={options.plan} coupon={options.coupon} onClose={closeBooking} />}
        </div>
      </DialogContent>
    </Dialog>
  );
}
