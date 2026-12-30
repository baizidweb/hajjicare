// components/ui/Button.jsx
"use client";

// size আর variant-এর ক্লাসগুলো আলাদা map-এ রাখা হলো যাতে combination সহজে হয়
const sizeClasses = {
  sm: "text-sm px-3 py-1.5 rounded-lg",
  md: "text-sm px-4 py-2.5 rounded-xl",
  lg: "text-base px-6 py-3 rounded-xl",
};

const variantClasses = {
  primary: "bg-primary text-white hover:bg-primary/90",
  secondary: "bg-secondary text-foreground hover:bg-secondary/80",
  outline: "border border-border bg-transparent hover:bg-muted",
  danger: "bg-red-500 text-white hover:bg-red-600",
  success: "bg-green-600 text-white hover:bg-green-500",
  info: "bg-blue-500 text-white hover:bg-blue-600",
};

function Button(
  {
    size = "md",
    variant = "primary",
    isLoading = false,
    disabled,
    children,
    className = "rounded-none",
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      // isLoading অবস্থায় double-submit আটকাতে disabled করে দেওয়া হচ্ছে
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-none
        transition-colors disabled:opacity-80 disabled:cursor-not-allowed
        ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {isLoading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
          aria-hidden="true" // স্ক্রিন রিডারকে decorative spinner ignore করাতে
        />
      )}

      {children}
    </button>
  );
}

export default Button;
