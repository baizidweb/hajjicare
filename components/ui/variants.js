// components/ui/variants.js
// সব component (Button, Input, Select ইত্যাদি) এখান থেকে class নেবে —
// নতুন variant/size লাগলে শুধু এই ফাইলে যোগ করুন, কোনো component ফাইল না পাল্টিয়ে।

export const sizeClasses = {
  sm: "text-sm px-3 py-1.5 rounded-sm",
  md: "text-sm px-4 py-2.5 rounded-md",
  lg: "text-base px-6 py-3 rounded-md",
};

export const variantClasses = {
  primary: "bg-primary text-white hover:bg-primary/90",
  secondary: "bg-secondary text-foreground hover:bg-secondary/80",
  outline: "border border-border bg-transparent hover:bg-muted",
  danger: "bg-danger text-white hover:bg-danger/90",
};

// ফর্ম input/select/textarea — সবার শেয়ার্ড base style, শুধু error/normal state আলাদা
export const fieldClasses = {
  base: "w-full rounded-md border px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-primary/40 disabled:opacity-50 disabled:cursor-not-allowed",
  error: "border-danger",
  normal: "border-border",
};