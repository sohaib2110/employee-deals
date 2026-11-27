# Employee Deals | عروض الموظفين

Employee discount marketplace for Egypt. Employees see real offers from real merchants, verify their employment, and claim offers. Merchants run a panel. The owner runs an admin panel. Arabic and English, RTL/LTR, installable PWA.

Live: https://employee-deals.ebrahimsohaib0.workers.dev

## Stack (all free tier, no paid service)
- Cloudflare Workers (API + static hosting), Cloudflare D1 (SQLite database), cron trigger hourly.
- Vanilla JS front end, no build step, no third-party scripts. Service worker + manifest = PWA.
- Source: `src/worker.js` (API), `public/` (app), `migrations/` (database schema), `tests/` (API and browser tests).

## Roles
- **Employee**: sign up, choose company, submit proof (employee ID or work email), admin verifies. Verified employees order offers.
- **Merchant**: sign up, admin approves the store, then add offers with images and dates. Handle orders. Reports.
- **Admin**: first account to press "Make me the site admin" on its profile page becomes admin (only works while no admin exists). Manages employees, companies, merchants, offers (approve/reject/feature), orders, commissions ledger, complaints, settings.

## Run locally
```
npm install
echo "AUTH_SECRET=$(head -c32 /dev/urandom | base64 | tr -d '/+=')" > .dev.vars
npx wrangler d1 migrations apply employee-deals-db --local
npx wrangler dev --port 8787
node tests/api.test.mjs        # needs a fresh local DB
node tests/ui.test.mjs         # needs Chrome at /usr/bin/google-chrome and a fresh local DB
```

## Deploy
```
export CLOUDFLARE_API_TOKEN=...   # token with Workers, D1 permissions
npx wrangler d1 migrations apply employee-deals-db --remote
npx wrangler secret put AUTH_SECRET
npx wrangler deploy
```

## Security notes
- Passwords: PBKDF2-SHA256, 100k iterations, per-user salt. Session: HMAC-signed cookie, HttpOnly, Secure, SameSite=Lax, 7 days.
- Origin check + JSON-only writes (CSRF), login and sign-up rate limits, strict CSP, no inline scripts, all output escaped, all SQL parameterized.
- Proof of employment is visible to admins only. Merchants see name, phone and company only on their own orders.
- Images are re-encoded to JPEG in the browser and stored in D1 (max about 450 KB each).

## Known limits (honest)
- No online payments inside the site. Subscriptions, ads and commissions are paid outside (bank transfer, InstaPay, Vodafone Cash) and recorded by admin in the ledger.
- No email or push notifications. Notifications are in-app (bell icon).
- Employment verification is manual by admin (no way to prove a work email without sending email).
- Images stored in D1: fine for hundreds of offers, move to object storage if it grows.
