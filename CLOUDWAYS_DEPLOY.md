# Cloudways deployment notes for Ellicottville Rental

This is a Next.js app with server routes for booking, availability, quote, CMS, login, pricing, and renter messages. It cannot be exported as a plain static HTML site without losing the backend.

## Best Cloudways target

Use a **Node.js application** on Cloudways, not a PHP/WordPress app.

Recommended production command:

```bash
npm install --omit=dev
npm run build
npm run start -- --hostname 127.0.0.1 --port $PORT
```

If Cloudways asks for a start command, use:

```bash
npm run start
```

and set the app port in Cloudways to the port they assign.

## Required production environment variables

Use the values from `.env.production.example`, replacing placeholders with real values in Cloudways:

- `NEXT_PUBLIC_SITE_URL=https://ellicottvillerental.com`
- `AIRBNB_ICAL_URL=...` real Airbnb iCal URL
- `STRIPE_SECRET_KEY=...` real Stripe live or test key
- `ADMIN_EMAIL=...`
- `ADMIN_PASSWORD=...`
- `CLEANING_FEE=350`
- `TAX_RATE=0.08`

Do not paste secrets into source files.

## Persistent data warning

The current first production version stores CMS, pricing, messages, and renter messages in JSON files under `data/`:

- `data/cms.json`
- `data/pricing.json`
- `data/messages.json`
- `data/renter-messages.json`

This works for a small Cloudways server if the app filesystem persists and deployments do not wipe `data/`. For a more robust production setup, move these to a database such as MySQL/Postgres/Supabase.

## Upload package

A zip package is created at:

```text
cloudways-deploy/ellicottville-redesign-cloudways.zip
```

Upload/extract it into the Cloudways app folder, then run install/build/start from that folder.

## After launch

1. Set DNS for `ellicottvillerental.com` to Cloudways.
2. Enable SSL in Cloudways.
3. Set `NEXT_PUBLIC_SITE_URL=https://ellicottvillerental.com`.
4. Add real Stripe keys and webhook handling before taking live payments.
5. Log into `/admin` and set weekday/weekend/override pricing.
6. Test `/booking` with a date range and confirm the quote breakdown appears.
