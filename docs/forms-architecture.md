# Form Architecture

HajjiCare forms use three layers. Keep responsibilities separate so Store and Admin forms share the same UI without sharing feature-specific business logic.

## Layer 1 — Design system

**Location:** `app/globals.css`

Owns reusable visual tokens and global form states:
- Semantic colors, typography, borders and radius.
- Store/Admin theme-aware focus border and focus outline.
- Shared form appearance must use existing tokens; do not add feature-specific hardcoded colors.

## Layer 2 — Shared form controls

**Location:** `components/shared/form/`

Owns reusable form UI and accessibility:
- `Input.jsx`
- `Select.jsx`
- `Textarea.jsx`
- `Checkbox.jsx`
- `RadioGroup.jsx`

These components handle consistent control styling, native attributes, refs and accessibility props. They must not contain API calls, business rules, database access or feature-specific validation.

Import from the folder barrel when useful:

```jsx
import { Input, Select, Textarea } from "@/components/shared/form";
```

## Layer 3 — Feature forms

**Locations:** feature folders under `components/admin/` and `components/store/`.

Feature forms compose shared controls and own:
- Field order, labels, help text and feature-specific layout.
- Form state with `useActionState` for multi-field submissions.
- Pending, success and server-error presentation.
- Calling the relevant Server Action.

Do not duplicate control styling or move feature business rules into shared controls.

## Validation and submission flow

**Location:** `validation/`

All reusable input validation and normalization belongs in plain JavaScript modules here, for example:
- `auth.js`
- `product.js`
- `category.js`
- `brand.js`
- `common.js`
- `order.js`

Server Actions call the relevant validator before continuing. Domain services may additionally enforce database-dependent integrity rules such as duplicate slugs, existing relations, permissions and stock constraints; those checks must stay on the server.

```text
Feature Form
    ↓ FormData
Server Action
    ↓
validation/*.js
    ↓ valid input
Domain Service
    ↓ database integrity + persistence
Database
```

Client-side validation is for user experience only. Never trust it as the security boundary; validate again on the server before writing data.
