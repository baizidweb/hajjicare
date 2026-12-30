// components/ui/Button/Button.jsx
import { sizeClasses, variantClasses } from "../variants";

export default function Button({
  size = "md",
  variant = "primary",
  isLoading = false,
  disabled,
  children,
  ref,
  className = "",
  ...props
}) {
  return (
    <button
      ref={ref}
      // isLoading অবস্থায় auto-disable, double submit আটকাতে
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-colors
        disabled:opacity-50 disabled:cursor-not-allowed
        ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {isLoading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
