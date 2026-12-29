# Form Architecture

HajjiCare keeps form code in three simple parts:

1. **Shared controls** — reusable input UI only.
2. **Feature forms** — labels, fields, local UI state and submit feedback.
3. **Server Actions / validation / models** — trusted validation and data changes.

## Shared controls

Location: `components/shared/form/`

- `Input` — text, email, number, password, checkbox and radio inputs.
- `Select` — native select.
- `Textarea` — multi-line text.
- `Checkbox` — checkbox shortcut built on `Input`.
- `RadioGroup` — options rendered with the shared `Input`.

Example:

```jsx
import { Input, Select, Textarea } from "@/components/shared/form";

<Input name="name" required placeholder="Product name" />
<Input name="price" type="number" min="0" size="lg" />
<Select name="status" defaultValue="draft">
  <option value="draft">Draft</option>
  <option value="active">Active</option>
</Select>
<Textarea name="description" rows={4} />
```

Use the default styles first. Add `className` only for a real layout or one-off visual difference. Use `size="sm" | "md" | "lg"` for input and select height.

These controls must not contain feature rules, API calls, Server Actions or database code.

## Validation flow

### 1. Client — user experience

Use native attributes such as `required`, `type`, `minLength`, `maxLength`, `min`, `max`, `step` and `pattern`. Display field-level errors returned by the server.

Browser validation is not a security boundary; requests can bypass it.

### 2. Server — trust boundary

Server Actions and Route Handlers must normalize and validate all submitted values. Check authentication, role permissions, identifiers, allowed values and cross-field rules before changing data.

Keep validation rules in plain JavaScript modules under `validation/` where they can be reused by different server entry points.

### 3. Database — data integrity

Mongoose schemas validate document shape and values. Use unique indexes for race-safe uniqueness and atomic updates for inventory and order operations. Enable update validators when relying on schema validation during updates.

## Submission flow

```text
Form UI
  -> Server Action
  -> Authentication and authorization
  -> Server-side validation
  -> Business logic
  -> Mongoose / MongoDB
  -> Return safe form state
```

Keep feature-specific state in the feature form. Use `useState` for a small interactive value and `useActionState` for multi-field submissions.
