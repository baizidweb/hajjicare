"use client";

import { forwardRef } from "react";

const sizes = {
  sm: "h-10",
  md: "h-11",
  lg: "h-12",
};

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
  return (
    <select
      ref={ref}
      aria-invalid={ariaInvalid ?? (error ? true : undefined)}
      className={`${sizes[size] || sizes.md} w-full cursor-pointer rounded-md border border-border bg-surface px-3 text-small text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary-subtle disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70 ${error ? "border-danger focus:border-danger focus:ring-danger/15" : ""} ${className}`}
      {...props}
    >
      {children}
    </select>
  );
});

export default Select;
