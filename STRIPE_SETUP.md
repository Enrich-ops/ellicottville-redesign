# Stripe setup for The Maples direct booking

The booking form creates a Stripe Checkout Session when Stripe is configured. If Stripe is not configured, the form still saves/acknowledges the booking request and tells the guest that payment follow-up is pending.

## Vercel environment variables

In Vercel → Project → Settings → Environment Variables, add:

```text
STRIPE_SECRET_KEY=sk_live_or_sk_test_from_stripe
STRIPE_WEBHOOK_SECRET=whsec_from_stripe_webhook
NEXT_PUBLIC_SITE_URL=https://your-vercel-or-live-domain
```

For production, use the live Stripe key and the live site URL. For testing, use Stripe test mode keys.

## Stripe webhook

In Stripe Dashboard → Developers → Webhooks → Add endpoint:

```text
https://your-domain.com/api/stripe/webhook
```

Select these events:

```text
checkout.session.completed
checkout.session.expired
```

Copy the signing secret that starts with `whsec_` into Vercel as:

```text
STRIPE_WEBHOOK_SECRET
```

Then redeploy the Vercel project.

## Checkout flow

1. Guest selects available dates.
2. Booking form gets quote from `/api/quote`.
3. Guest clicks Book Now.
4. `/api/booking` saves inquiry and creates Stripe Checkout Session.
5. Guest pays on Stripe.
6. Stripe redirects to `/booking/success`.
7. Stripe webhook marks the inquiry as paid in saved messages when persistent storage is configured.

## Required for reliable admin records on Vercel

Connect Vercel KV / Upstash Redis so paid booking statuses and booking messages persist across serverless invocations.
