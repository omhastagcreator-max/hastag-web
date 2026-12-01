# Launching the new pages (/video-production, /meta-ads, /book-session + ₹99 booking)

Live right now (`NEW_SERVICE_PAGES = false`): the redesigned homepage, the fixed "11 Years" section and the
real client videos. Everything else looks and works as before; booking buttons go to the free strategy form.

To launch the rest:

1. `src/config/launch.ts` → `export const NEW_SERVICE_PAGES = true;`
2. Add the Razorpay / storage environment variables on Vercel (see `BOOKING_SETUP.md`) and redeploy.
   Until they're set the ₹99 step shows "Online booking is being set up – no payment was taken".
3. Add these redirects to `vercel.json` (next to "rewrites") so old links land on the new pages:

```json
"redirects": [
  { "source": "/influencer-ugc", "destination": "/video-production", "permanent": true },
  { "source": "/performance-marketing", "destination": "/meta-ads", "permanent": true }
]
```

4. Fill in the case-study fields in `src/data/caseStudies.ts` (brand, challenge, strategy, ad revenue).

The `redesign/full-launch` branch already has steps 1 and 3 done.
