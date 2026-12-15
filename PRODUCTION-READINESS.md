# HajjiCare – Release readiness

## Current status

**Pre-production candidate — not yet certified for live commerce.** The repository CI pipeline now runs a clean install, MongoDB replica-set setup, automated tests, ESLint and a production build. A successful CI build does not replace live OAuth/payment testing, populated-database QA, browser/device testing or operational monitoring.

## Included functionality

- Storefront homepage, active category navigation and footer category links
- Product listing, text search, category filtering, sorting and pagination
- Product details, stock display and moderated reviews
- Customer registration/login using email/password and optional Google OAuth
- Signed JWT sessions in HTTP-only cookies
- No mobile OTP authentication; phone numbers are contact/delivery data only
- MongoDB-backed rate limits for email/password and Google OAuth, registration and public order tracking
- Atomic Google identity linking with state, PKCE and OIDC nonce validation
- Atomic cart add/update operations that preserve concurrent quantity changes
- Storefront product listing, homepage and detail queries exclude inactive categories
- Transactional checkout, order-status and inventory service modules
- Atomic admin inventory adjustments with negative-stock protection and audit logs
- Inventory audit logs when cancellation restores reserved stock
- Customer wishlist and database-backed cart
- COD checkout, coupon redemption and transactional stock reservation
- Customer order history, order details and public order tracking
- Admin/manager product, category, order, inventory, customer, review and coupon tools
- Admin/manager basic CMS pages, navigation items and media URL records
- Independent storefront/admin appearance presets (currently browser-local, not database-wide)
- Metadata, robots and sitemap foundation

## Automated checks

The latest rate-limiting PR CI run completed successfully:

- npm ci
- MongoDB 8 single-node replica-set startup
- npm test — 24 tests, including concurrent rate-limit, Google account-linking, checkout rollback, coupon concurrency, order cancellation, inventory oversell, concurrent cart mutation and storefront category visibility integration tests
- npm run lint
- npm run build

The main branch has successful clean-install, MongoDB replica-set integration, lint and production-build runs after the authentication, rate-limiting and checkout changes.

## Security blocker: MongoDB Node.js driver

The committed Mongoose 8 dependency tree resolves MongoDB Node.js driver 6.20.0. npm audit reports two critical package findings caused by the vulnerable driver dependency. The critical SRV validation advisory affects mongodb+srv:// connection strings and is fixed in the MongoDB Node.js driver 7.8.0+; the Mongoose 8 dependency range does not accept that major driver line.

A Mongoose 9.13.5 / MongoDB driver 7.9.1 lockfile prototype was generated and validated in CI: npm audit reported zero vulnerabilities, and the replica-set setup, lint and production build passed. That dependency upgrade is **not yet committed to the repository lockfile**, so the current committed dependency tree remains affected. Do not treat the prototype as the current production dependency state. Before using a mongodb+srv:// production URI, commit and verify the Mongoose 9 lockfile upgrade or apply the documented explicit-host mongodb:// workaround while the upgrade is completed.

References:
- [MongoDB Node.js driver SRV validation advisory (CVE-2026-126837)](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c)
- [Mongoose 8 → 9 migration guide](https://mongoosejs.com/docs/migrating_to_9.html)

## Required before go-live

- Resolve the MongoDB driver audit blocker and rerun npm ci, npm audit, tests, lint and build using the committed lockfile.
- Configure MongoDB Atlas or another replica-set deployment and test transaction/retry behavior.
- Run npm run migrate-rate-limit-indexes once on the production database if automatic index creation is disabled.
- Configure a strong unique SESSION_SECRET, optional RATE_LIMIT_SECRET, canonical HTTPS site URL and production Google OAuth callback if Google sign-in is used.
- Implement and verify SSLCommerz before offering online payments; the current checkout is COD-only.
- Implement signed Cloudinary upload flow; the current Media Library registers existing HTTPS URLs only.
- Verify RBAC, checkout, coupons, stock restoration, reviews and admin actions against a populated staging database.
- Complete responsive, accessibility, keyboard, SEO and real-device testing.
- Configure verified support contact/social links and approved legal/policy content.
- Complete remaining operational modules listed in AUDIT-REPORT.md.

Do not deploy this application as a fully production-ready store until the security blocker, payment integration and required staging checks above have passed.
