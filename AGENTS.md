<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## HajjiCare UI rules

- Storefront route content must use the shared `store-container` utility for its page-level content width and responsive gutters.
- Admin route content must use `w-full`; do not constrain admin pages with `max-w-*` wrappers.
- `rounded-lg` is the maximum allowed border radius across storefront and admin UI. Do not use larger radius utilities such as `rounded-xl`, `rounded-2xl`, `rounded-full`, or arbitrary radii above this limit.
- Use `shadow-none` throughout the storefront and admin dashboard. Do not add box shadows to cards, menus, drawers, dialogs, or buttons.
- Use simple, fast, subtle transitions for dropdowns, drawers, modals, collapsible sections, and interactive states. Respect reduced-motion preferences and avoid flashy/bouncy animation.

