# Test plan

The current environment did not have the project dependencies installed, so automated Next.js/ESLint/runtime tests were not executed. Use the following smoke-test plan after `npm ci` and MongoDB replica-set setup.

1. Register with email/password, sign out, sign in and verify session expiry/cookie flags.
2. Configure Google OAuth and verify successful sign-in, invalid state rejection and blocked-account rejection.
3. Create an active category and product; verify listing, category page, search, sorting, pagination and product details.
4. Add a product to wishlist/cart; change quantities; verify stock limits.
5. Place COD order with valid Dhaka and non-Dhaka addresses; verify delivery charge, coupon usage, cart clearing and stock reservation.
6. Attempt concurrent checkout for the same stock and confirm stock never becomes negative.
7. Cancel an eligible order once and confirm stock restores exactly once; reject invalid status transitions.
8. Adjust inventory and confirm an inventory log is created in the same transaction.
9. Submit review only after a delivered order; verify pending status and admin moderation.
10. Verify staff/manager/admin access boundaries and customer blocking.
11. Verify media host restrictions, CMS publication, navigation ordering and footer category visibility.
12. Verify login/register rate limits, IP bucket isolation, atomic concurrent increments and TTL cleanup.
13. Verify public order tracking throttles repeated lookups without exposing internal order data.
14. Test responsive behavior, keyboard navigation, form errors, empty states, metadata, sitemap and robots.
