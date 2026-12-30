// components/ui/form/Select.jsx
import Field from "./Field";
import { fieldClasses } from "../variants";

export default function Select({
  label,
  id,
  error,
  options = [], // [{ value, label }] — প্রতিটা ব্যবহারের জায়গায় আলাদা <option> লেখা লাগে না
  placeholder,
  className = "",
  ref,
  ...props
}) {
  return (
    <Field label={label} id={id} error={error}>
      <select
        id={id}
        ref={ref}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${fieldClasses.base} bg-white ${error ? fieldClasses.error : fieldClasses.normal} ${className}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </Field>
  );
}