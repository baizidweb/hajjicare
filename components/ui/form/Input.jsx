// components/ui/form/Input.jsx
import { fieldClasses } from "../variants";
import Field from "./Field"; 



export default function Input({
  label='label',
  id,
  error,
  className = "",
  ref,
  ...props // type, placeholder, name, required, disabled ইত্যাদি সব এখান থেকেই যাবে
}) {
  return (
    <Field label={label} id={id} error={error}>
      <input
        id={id}
        ref={ref}
        placeholder="name"
        // error থাকলে screen reader-কে signal দেয় যে এই field invalid
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${fieldClasses.base} ${error ? fieldClasses.error : fieldClasses.normal} ${className}`}
        {...props}
      />
    </Field>
  );
}