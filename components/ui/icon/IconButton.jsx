// components/ui/Icon/IconButton.jsx
import { variantClasses } from "../variants";

const iconSizeClasses = { sm: "p-1.5", md: "p-2", lg: "p-2.5" };

export default function IconButton({
  icon: IconComponent,
  label, // accessible name — icon-only button-এ visual text নেই বলে mandatory
  size = "md",
  variant = "outline",
  ref,
  className = "",
  ...props
}) {
  return (
    <button
      ref={ref}
      aria-label={label}
      className={`inline-flex items-center justify-center rounded-md transition-colors
        ${iconSizeClasses[size]} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      <IconComponent size={18} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
