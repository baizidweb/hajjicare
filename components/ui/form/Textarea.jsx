// components/ui/form/TextArea.jsx
import Field from "./Field";
import { fieldClasses } from "../variants";

export default function TextArea({
  label,
  id,
  error,
  rows = 4,
  className = "",
  ref,
  ...props
}) {
  return (
    <Field label={label} id={id} error={error}>
      <textarea
        id={id}
        ref={ref}
        rows={rows}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        // resize-none রাখা হলো যাতে user drag করে layout ভেঙে না ফেলতে পারে
        className={`${fieldClasses.base} resize-none ${error ? fieldClasses.error : fieldClasses.normal} ${className}`}
        {...props}
      />
    </Field>
  );
}