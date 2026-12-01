# ₹99 Strategy Session – setup

The questionnaire (every "Book Your Strategy Session" button, and `/book-session`) is live.
Payments switch on as soon as the server has Razorpay credentials. Until then visitors see
"Online booking is being set up – no payment was taken" with a WhatsApp fallback. A success
screen is never shown without a payment verified on the server.

## 1. Vercel → Project → Settings → Environment Variables (Production)

| Variable | Where to get it |
|---|---|
| `RAZORPAY_KEY_ID` | Razorpay → Settings → API Keys (`rzp_live_…`) |
| `RAZORPAY_KEY_SECRET` | Same screen. **Server-only – never prefix with `VITE_`.** |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay → Settings → Webhooks → add `https://<domain>/api/booking?action=webhook`, events `payment.captured` + `order.paid` |
| `BLOB_READ_WRITE_TOKEN` | Vercel → Storage → connect a **private** Blob store (also used by the website editor) |
| `SUPABASE_SERVICE_ROLE_KEY` *(optional)* | Supabase → Project Settings → API. Run `supabase/bookings.sql` first. If set, bookings go to the `strategy_bookings` table instead of Blob. |

Redeploy after adding them.

## 2. Test before going live
Use Razorpay **test** keys (`rzp_test_…`) on a Preview deployment, pay with a Razorpay test card,
and check the booking shows as `paid` (Supabase table, or Razorpay → Orders → notes).

## How it works
1. `POST /api/booking?action=create` – validates every answer against `src/lib/booking/config.js`,
   stores the lead as `pending`, creates a ₹99 Razorpay order (answers copied into the order notes).
   The same questionnaire session always reuses the same order; an email/WhatsApp that already paid
   in the last 30 days gets "already booked" instead of a second charge.
2. Razorpay Checkout opens with that order.
3. `POST /api/booking?action=verify` – checks the HMAC signature with the secret, fetches the payment
   from Razorpay, confirms order id + ₹99 + captured (captures it if only authorized), then marks paid.
4. The webhook does the same if the visitor closes the tab before step 3.
5. Only then: confirmation + Calendly scheduler + `Payment_Successful` conversion event.

Tests: `npm run test:cms` (runs `backend/tests/booking.test.js`).

## Questions / options
Edit `src/lib/booking/config.js` – the browser and the server both read it.

---

# Product / package checkout (Quick Buy & product pages)

Uses the same Razorpay keys. `/api/checkout` reads the product's price from Supabase `products`
on the server, creates the Razorpay order at that price, and after payment verifies the signature,
the order and the captured amount with Razorpay before writing the row to `orders` (shown in
/admin → Orders). The browser never sends an amount and never writes orders.

- Set `SUPABASE_SERVICE_ROLE_KEY` (recommended), then run `supabase/orders_hardening.sql` to remove
  public write access to `orders`. Without the service key the server falls back to the public anon
  key, i.e. the same access the browser had before.
- The Razorpay webhook (`/api/booking?action=webhook`) also records product payments if a customer
  closes the window before verification finishes.
- Products with price 0 ("Custom") and the built-in fallback cards open the strategy-session questionnaire.

Tests: `npm run test:cms` (includes `backend/tests/checkout.test.js`).
