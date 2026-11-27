# Test report

Run against the local Worker and then against the live deployment (https://employee-deals.ebrahimsohaib0.workers.dev). Test data was wiped from the live database afterwards (0 users, 0 offers).

## API tests (`tests/api.test.mjs`): 92 of 92 passed, local and live
Covers: sign-up and duplicate email, weak password, admin claim (only once), role separation (employee/merchant/admin), merchant approval, offer validation (discount above original, bad dates, non-image upload, medical offer needs license), offers hidden until approved, discount percentage, Arabic search, category and governorate filters, employee verification gate, order flow (pending, confirmed, completed, no skipping), stock decrement and restore on cancel, 5% commission ledger (1600 EGP order = 80 EGP), reviews (only after completion, once), favorites, company-exclusive offers hidden from the public and from other companies, free plan limit (3) and its removal on Pro, edits sending offers back to review, expiry hiding and the sweep, complaints and admin reply, merchant report, admin stats, subscription ledger entries, login rate limit (429 after 8 failures), forged session, cross-origin POST (403), non-JSON POST (415), SQL-injection string treated as text, password change, security headers.

## Browser tests (`tests/ui.test.mjs`, headless Chrome): 27 of 27 passed, local and live
Real clicks and forms: Arabic default and RTL, English and LTR switch, honest empty state, service worker registered, manifest standalone, admin claim, merchant sign-up, merchant under-review state, admin approving a merchant, merchant adding an offer with a real image upload (resized in the browser), admin approving the offer, offer and uploaded image visible on the public home, employee sign-up and verification gate, admin sees proof of employment and verifies, employee order with code, merchant confirm and complete, review, commission visible in the admin ledger, zero console errors, no horizontal overflow at 390 px (home, offer, merchant orders, admin).

## Not tested / not covered
- Real phones (iOS Safari, Android Chrome): tested with Chrome's mobile emulation only (390x844, touch).
- Install prompt on a real device (manifest and service worker verified, the browser's install UI was not).
- Load: free-tier limits are large for a start (Workers 100k requests/day, D1 5M row reads/day per Cloudflare's published free plan) but were not load-tested.
- Real merchants, real employees, real money: none yet. The site is empty on purpose.
