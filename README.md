# HajjiCare

A JavaScript-only Next.js App Router e-commerce application for Hajj, Umrah and Islamic travel essentials.

## Stack

- Next.js 16 App Router and React 19
- Tailwind CSS v4
- MongoDB + Mongoose
- Server Actions → Services → Mongoose Models
- Email/password authentication (`bcryptjs`)
- Google OAuth 2.0 with state + PKCE and ID-token verification (`jose`)
- Signed JWT sessions in HTTP-only cookies
- Google OAuth state + PKCE + OIDC nonce verification
- Atomic cart mutations and transactional checkout, order-status and inventory services
- Storefront product queries exclude products in inactive categories
- MongoDB-backed fixed-window rate limiting for authentication and public order tracking

## Requirements

- Node.js 20.9+
- npm
- MongoDB replica set (local single-node replica set or MongoDB Atlas replica set)

**Important:** Checkout stock reservation, cancellation restock and inventory adjustments use MongoDB transactions. A standalone MongoDB server is not sufficient.

## Local setup

1. Open the `hajjicare` project directory.
2. Run `npm ci`.
3. Run `npm run setup:local`. This creates `.env.local` from `.env.example` and generates a unique `SESSION_SECRET`. It never overwrites an existing `.env.local`.
4. Start the local MongoDB replica set with `docker compose up -d`. Docker Desktop must be installed and running.
5. The local database URI is already configured as `mongodb://127.0.0.1:27017/hajjicare?replicaSet=rs0`. Wait until the `hajjicare-mongodb` container is healthy before starting the app.
6. Set `NEXT_PUBLIC_SITE_URL` to the canonical site URL if it differs from the local default.
7. Run `npm run create-admin` after temporarily adding `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` to `.env.local`.
8. Remove the temporary admin variables.
9. Run `npm run migrate-rate-limit-indexes` once to create the rate-limit indexes.
10. Run `npm run dev`.

To stop the local database without deleting its data, run `docker compose stop`. To remove the container while keeping the database volume, run `docker compose down`. Do not use `docker compose down -v` unless you intentionally want to delete the local database volume.

## Authentication

Email/password and Google OAuth are supported. Google OAuth is optional until configured.

1. Create an OAuth 2.0 Web application in Google Cloud Console.
2. Add the local origin and exact callback URL: `http://localhost:3000/api/auth/google/callback`.
3. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REDIRECT_URI`.
4. For production, use the real HTTPS domain and exact HTTPS callback URL.

Google sign-in verifies the ID token signature, issuer, audience, verified email and the OIDC nonce. The callback also validates state and PKCE. An existing account is linked only when the Google email is verified; linking uses an atomic conditional update so a concurrent callback cannot overwrite a different Google identity.

Mobile number + OTP is not an authentication method. A phone number is collected only where needed for delivery/contact and public order lookup.

Authentication and order tracking limits are stored in MongoDB with atomic counters and TTL cleanup:

- Login: 10 attempts per IP per 15 minutes.
- Registration: 5 attempts per IP per hour.
- Public order tracking: 10 lookups per IP per 15 minutes.

Set an optional dedicated RATE_LIMIT_SECRET (minimum 32 characters); otherwise the rate limiter uses SESSION_SECRET. The rate-limit collection stores HMAC-hashed identifiers, not raw IP addresses.

## Implemented storefront

- Database-backed homepage, categories and navigation
- Product listing with text search, category filtering, sorting and pagination
- Product details, stock availability, product specifications and moderated reviews
- Customer wishlist
- Database-backed cart
- Checkout with Cash on Delivery, coupon validation and transactional stock reservation
- Customer order history and order detail
- Order tracking using order number + checkout phone number
- Basic information pages

## Implemented admin foundation

- Protected dashboard and role checks
- Product create, edit and archive
- Category create and activation/deactivation
- Order status workflow with status history and stock restoration on cancellation
- Inventory adjustments with transactional inventory log
- Customer activation/blocking
- Review moderation
- Coupon creation and checkout redemption
- Sales overview/report cards
- Basic CMS page creation/publication
- Navigation item create/delete
- Media URL library (register/delete HTTPS Cloudinary or Unsplash URLs)
- Admin appearance settings

## Environment variables

See `.env.example` for all variables. Delivery defaults are ৳70 inside Dhaka and ৳100 outside Dhaka; override with `DELIVERY_CHARGE_DHAKA` and `DELIVERY_CHARGE_OUTSIDE_DHAKA`.

Optional public settings:

- `NEXT_PUBLIC_SUPPORT_PHONE`
- `NEXT_PUBLIC_SUPPORT_EMAIL`
- `NEXT_PUBLIC_WHATSAPP_NUMBER`
- `NEXT_PUBLIC_FACEBOOK_URL`
- `NEXT_PUBLIC_INSTAGRAM_URL`

## Production validation before launch

Run locally after installing dependencies:

    npm ci
    npm test
    npm run lint
    npm run build
    npm run start

Run npm run migrate-rate-limit-indexes once per production database before deploying if automatic index creation is disabled.

Cart mutations use atomic MongoDB updates to avoid lost concurrent adds. Checkout and order-status business logic lives in service modules. Checkout uses a MongoDB transaction to reserve stock, redeem a coupon, create the order and clear the cart atomically. Cancelling an order restores stock and writes inventory audit logs in the same transaction. Admin stock adjustments also use a transaction and prevent concurrent deductions from taking stock below zero.

Then test registration/login, Google OAuth, product browsing, cart, coupon redemption, checkout, order status transitions, stock restoration, inventory adjustments, review moderation, responsive layouts and sitemap/robots on the real MongoDB replica set.

## Current integration boundaries

- Checkout currently supports Cash on Delivery only. SSLCommerz initiation, callback validation, IPN verification, refund handling and live payment settlement must be implemented and tested before enabling online payments.
- Media Library currently registers reusable HTTPS image URLs. Direct Cloudinary upload/signature flow is not included.
- CMS currently supports basic text page creation/publication and navigation management; it is not a full drag-and-drop block editor.
- Support tickets, loyalty/referrals, returns/refund workflows, staff/permission management UI, two-factor authentication and customer address-book management are not included in this iteration.
- Replace the sample information-page copy and configure real business contact/social URLs and final legal policies before launch.

Never commit `.env.local`, API secrets, database credentials or production keys.
