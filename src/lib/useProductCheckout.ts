import { useCallback, useState } from "react";
import { useRazorpay } from "react-razorpay";
import { toast } from "sonner";
import { requestBooking } from "@/components/BookingProvider";
import { track, trackOnce } from "@/lib/track";

export type CheckoutState = "idle" | "creating" | "checkout" | "verifying";

interface Product {
  id: string;
  title: string;
}

/**
 * Buy a product/package from /admin → Products.
 * The server sets the price (from Supabase) and verifies the payment with Razorpay before
 * anything is recorded or shown as successful. The browser never sends an amount.
 */
export function useProductCheckout(source: string) {
  const { Razorpay } = useRazorpay();
  const [state, setState] = useState<CheckoutState>("idle");
  const [busyId, setBusyId] = useState<string | null>(null);

  const buy = useCallback(
    async (product: Product) => {
      if (state !== "idle") return; // one checkout at a time, no double clicks
      setBusyId(product.id);
      setState("creating");
      track("CTA_Click", { cta_location: source, cta_type: "product_checkout", product: product.title });
      const done = () => {
        setState("idle");
        setBusyId(null);
      };

      let data: { orderId?: string; keyId?: string; amount?: number; currency?: string; productName?: string; error?: string; code?: string } = {};
      try {
        const r = await fetch("/api/checkout?action=create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id }),
        });
        data = await r.json().catch(() => ({}));
        if (!r.ok) {
          done();
          if (data.code === "not_purchasable") {
            requestBooking({ source: `${source}_custom_price` });
            return;
          }
          if (r.status === 503 || (r.status === 404 && !data.error)) {
            toast.info("Online payments are being set up", { description: "No payment was taken. Book a strategy session and we'll get you started." });
            requestBooking({ source: `${source}_payments_unavailable` });
            return;
          }
          toast.error(data.error || "Couldn't start the payment. Please try again.");
          return;
        }
      } catch {
        done();
        toast.error("We couldn't reach our payment server. Check your connection and try again.");
        return;
      }

      if (!Razorpay) {
        done();
        toast.error("The secure payment window could not load. Please disable any blocker and try again.");
        return;
      }

      setState("checkout");
      track("Booking_Initiated", { checkout_type: "product", product: data.productName, value: (data.amount || 0) / 100, currency: "INR", source });
      const rzp = new Razorpay({
        key: data.keyId,
        order_id: data.orderId,
        amount: data.amount,
        currency: data.currency,
        name: "HastagCreator",
        description: data.productName,
        image: "/logo.png",
        theme: { color: "#0033FF" },
        modal: { ondismiss: () => done() },
        handler: async (resp: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          setState("verifying");
          try {
            const r = await fetch("/api/checkout?action=verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(resp),
            });
            const v = await r.json().catch(() => ({}));
            if (r.ok && v.status === "paid") {
              trackOnce(`paid-${v.paymentId}`, "Payment_Successful", { checkout_type: "product", product: v.productName, value: v.amount, currency: v.currency || "INR", source }, { eventId: v.paymentId, persist: true });
              toast.success("Payment confirmed – thank you!", {
                description: `${v.productName} · payment ID ${v.paymentId}. Our team will contact you on WhatsApp shortly.`,
                duration: 15000,
              });
            } else {
              toast.error("We couldn't confirm your payment yet", {
                description: `If money was deducted, don't pay again – message us on WhatsApp with payment ID ${resp.razorpay_payment_id}.`,
                duration: 20000,
              });
            }
          } catch {
            toast.error("We couldn't confirm your payment yet", {
              description: `If money was deducted, don't pay again – message us on WhatsApp with payment ID ${resp.razorpay_payment_id}.`,
              duration: 20000,
            });
          } finally {
            done();
          }
        },
      } as unknown as ConstructorParameters<typeof Razorpay>[0]);
      rzp.on("payment.failed", (resp: { error?: { description?: string } }) => {
        toast.error(resp?.error?.description ? `Payment failed: ${resp.error.description}` : "Payment failed. No money was taken – please try again.");
      });
      rzp.open();
    },
    [Razorpay, source, state],
  );

  return { buy, state, busyId };
}
