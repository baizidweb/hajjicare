# Form Architecture

Forms are split by responsibility, not by how many files can be created.

## Folder responsibilities

```text
components/
  shared/
    form/                 # Native form controls and shared visual defaults
  admin/
    product/ProductForm   # Product fields, local UI state and submit feedback
    categories/CategoryForm
    brands/BrandForm
  store/
    auth/
      LoginForm
      RegisterForm
actions/                  # Server Actions: auth, authorization, validation, mutation
models/                   # Mongoose document and database constraints
```

## 1. Shared controls

Location: `components/shared/form/`

- `Input` — native input types; supports `sm`, `md`, and `lg`.
- `Select` — native select; supports the same sizes.
- `Textarea` — native multi-line input.
- `Checkbox` — small checkbox convenience component built on `Input`.
- `RadioGroup` — options rendered with the shared `Input`.

Shared controls own only reusable markup, accessibility defaults, and common styling. They must not know about products, categories, authentication, APIs, Server Actions, or MongoDB.

Prefer the defaults:

```jsx
import Input from "@/components/shared/form/Input";
import Select from "@/components/shared/form/Select";
import Textarea from "@/components/shared/form/Textarea";

<Input name="name" required placeholder="Product name" />
<Input name="price" type="number" min="0" size="lg" />
<Select name="status" defaultValue="draft">
  <option value="draft">Draft</option>
  <option value="active">Active</option>
</Select>
<Textarea name="description" rows={4} />
```

Use `className` only for a genuine one-off difference, such as uppercase text or a custom select chevron. Do not repeat the shared border, background, radius, padding, typography, or focus styles.

## 2. Feature forms

A feature form owns:
- Field names, labels, help text, and feature-specific layout.
- Small interactive UI state, such as a live slug or image preview.
- The Server Action binding and pending/success/error presentation.

Keep feature forms in their feature folders. Do not move feature-specific fields into the shared controls folder. Extract a field-layout component only when the same label/help/error structure is genuinely reused.

Use `useState` for a small interactive value and `useActionState` for a multi-field submission.

## 3. Server trust boundary

The browser improves usability; it does not establish trust.

1. **Client UX:** native attributes such as `required`, `minLength`, `maxLength`, `min`, `max`, and `step`.
2. **Server Action / Route Handler:** normalize and validate every submitted value; verify authentication, role permissions, ownership, identifiers, allowed values, and cross-field rules.
3. **Mongoose / MongoDB:** enforce document constraints and indexes. Use atomic updates for race-sensitive operations such as inventory.

Do not rely on client validation or disabled controls for security.

## Submission flow

```text
Feature Form
  -> Server Action
  -> Authentication + authorization
  -> Server-side validation
  -> Feature business logic
  -> Mongoose / MongoDB
  -> Safe form state returned to UI
```

Keep database operations out of client components and keep feature business rules out of shared UI controls.
