# HajjiCare – Release readiness

## Current status

**Pre-production candidate — not yet certified production-ready.** The current source has been statically checked and several access-control and commerce-integrity defects were corrected. A full Next.js build, live database test and browser QA remain outstanding.

## Included functionality

- Storefront homepage, active category navigation and footer category links
- Product listing, text search, category filtering, sorting and pagination
- Product details, stock display and moderated reviews
- Customer registration/login using email/password and optional Google OAuth
- JWT sessions in HTTP-only cookies
- Customer wishlist and database-backed cart
- COD checkout, coupon redemption and transactional stock reservation
- Customer order history, order details and public order tracking
- Admin/manager product, category, order, inventory, customer, review and coupon tools
- Admin/manager basic CMS pages, navigation items and media URL records
- Independent storefront/admin appearance presets (currently browser-local, not database-wide)
- Metadata, robots and sitemap foundation

## Checks completed for this source snapshot

- 96 JS/JSX/MJS files parsed with 0 syntax diagnostics.
- All `.js` and `.mjs` files passed `node --check`.
- No unresolved local imports or duplicate imported bindings found.
- `package.json` and `package-lock.json` root dependency declarations match.
- No duplicate App Router route definitions found.
- No `.env.local` or production secrets included.

## Checks that could not be run

- `npm ci` timed out in this environment; therefore `npm run lint` and `npm run build` were not run.
- Browser viewport testing was not available.
- MongoDB replica-set integration and transaction tests were not run.
- Google OAuth and third-party integrations were not tested with live credentials.

## Required before go-live

- Run `npm ci`, `npm run lint`, `npm run build` and `npm run start` in a network-enabled environment.
- Configure MongoDB Atlas or a replica-set deployment and test transaction/retry behavior.
- Configure a strong unique `SESSION_SECRET`, canonical HTTPS site URL and production Google OAuth callback if Google sign-in is used.
- Implement and verify SSLCommerz before offering online payments; the current checkout is COD-only.
- Implement signed Cloudinary upload flow; the current Media Library registers existing HTTPS URLs only.
- Add rate limiting to login/register and public order tracking.
- Verify RBAC, checkout, coupons, stock restoration, reviews and admin actions against a populated test database.
- Complete responsive, accessibility, keyboard, SEO and real-device testing.
- Configure verified support contact/social links and approved legal/policy content.
- Complete remaining operational modules listed in `AUDIT-REPORT.md`.

Do not deploy this ZIP as a fully production-ready store until all required checks and integrations above have passed.
