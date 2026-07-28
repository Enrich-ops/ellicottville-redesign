# The Maples — modern direct-booking website starter

This is a working Next.js prototype for replacing `https://ellicottvillerental.com/` with a sleeker direct-booking site.

## What is implemented

- Modern luxury-style homepage using photos pulled from the existing site.
- Booking page with date, guest, and guest-contact fields.
- Availability API that reads Airbnb + VRBO iCal feeds from environment variables.
- Pricing API hook with a base nightly price now and a place to plug in a real Airbnb/channel-manager rate feed.
- Stripe Checkout integration, activated by `STRIPE_SECRET_KEY`.
- Owner backend at `/admin/messages` that displays booking inquiries/messages.
- Local JSON message store for prototype review.

## Important Airbnb pricing note

Airbnb iCal feeds show reservations/blocked dates, but they do **not** include nightly prices. To truly “copy Airbnb pricing,” the production build needs one of these:

1. A channel manager / PMS API such as Hospitable, OwnerRez, Lodgify, Guesty, Hostaway, etc.
2. A pricing tool API such as PriceLabs/Wheelhouse/Beyond if that is where the rates are managed.
3. Manual pricing rules entered into the backend.

The code supports an `AIRBNB_RATE_API_URL` hook and falls back to `AIRBNB_BASE_NIGHTLY_PRICE` until a live rate source is connected.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then open:

- Homepage: http://localhost:3000
- Booking: http://localhost:3000/booking
- Owner inbox: http://localhost:3000/admin/messages

## Environment variables

See `.env.example`.

Required for launch:

- `AIRBNB_ICAL_URL`
- `VRBO_ICAL_URL`
- `STRIPE_SECRET_KEY`
- `NEXT_PUBLIC_SITE_URL`

Recommended before launch:

- Real database: Supabase/Neon/Postgres instead of `data/messages.json`.
- Admin authentication for `/admin/messages`.
- Stripe webhook handler to mark paid reservations confirmed.
- Email/SMS notifications for new inquiries.
- Production hosting on Vercel or similar.
