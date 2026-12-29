# Form Validation Architecture

HajjiCare uses three validation layers. Each layer protects a different boundary.

## Layer 1 — Client-side validation

**Location:** Feature forms under `components/admin/` and `components/store/`.

Purpose: provide immediate feedback before submission. Use native constraints such as `required`, `type="email"`, `minLength`, `maxLength`, `min`, `max`, `step`, and `pattern`. Show clear inline messages for invalid fields and server-returned errors.

Client validation is for UX only. Browser checks can be bypassed and must never be treated as a security boundary. Keep feature-specific rules in the relevant form; shared controls are UI primitives.

## Layer 2 — Server-side validation

**Location:** Plain JavaScript modules under `validation/`, called by Server Actions or Route Handlers before mutation.

Responsibilities:
- Normalize untrusted FormData / JSON values.
- Validate required fields, types, lengths, formats, allowed values and cross-field rules.
- Validate identifiers before database access.
- Return safe, actionable errors.

Database-dependent checks (existing relations, permissions, duplicate values) must remain server-side and be protected by database constraints where concurrency matters.

## Layer 3 — Database validation and integrity

**Location:** Mongoose schemas, MongoDB indexes and atomic database operations.

Responsibilities:
- Schema types, required fields, enums, min/max, custom validators and nested document validation.
- Unique indexes for race-safe uniqueness (for example email, slug, SKU and order number).
- References and data integrity.
- Atomic conditional updates and transactions for concurrent inventory/order operations.

Enable Mongoose update validators when update operations rely on schema validation. A `findOne()` pre-check does not replace a unique index because concurrent requests can pass the check together.

## Request flow

```text
User Input
    ↓
Layer 1 — Client validation (UX)
    ↓
Server Action / Route Handler
    ↓
Layer 2 — Server validation (trust boundary)
    ↓
Domain service — authorization + business rules
    ↓
Layer 3 — Mongoose / MongoDB integrity
    ↓
Database
```

## Shared form controls

**Location:** `components/shared/form/`

`Input`, `Select`, `Textarea`, `Checkbox`, and `RadioGroup` are reusable UI/accessibility primitives. They are not a validation layer and must not contain feature business rules, API calls or database access.
