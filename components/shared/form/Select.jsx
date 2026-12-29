"use client";

import { forwardRef } from "react";

const Select = forwardRef(function Select(
  {
    className = "",
    size = "md",
    error = false,
    "aria-invalid": ariaInvalid,
    children,
    ...props
  },
  ref,
) {
  const sizeClassNames = { sm: "h-10", md: "h-11", lg: "h-12" };

  return (
    <select
      ref={ref}
      aria-invalid={ariaInvalid ?? (error ? true : undefined)}
      className={`${sizeClassNames[size] || sizeClassNames.md} w-full cursor-pointer rounded-md border border-border bg-surface px-3 text-small text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70 ${error ? "border-danger focus:border-danger focus:ring-danger/15" : ""} ${className}`}
      {...props}
    >
      {children}
    </select>
  );
});

export default Select;
