"use client";

import { forwardRef } from "react";

const baseClassName =
  "w-full rounded-md border border-border bg-surface px-3 text-small text-foreground outline-none transition placeholder:text-muted disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70";

const sizeClassNames = {
  sm: "h-10",
  md: "h-11",
  lg: "h-12",
};

const Input = forwardRef(function Input(
  {
    className = "",
    size = "md",
    type = "text",
    error = false,
    "aria-invalid": ariaInvalid,
    ...props
  },
  ref,
) {
  const isHidden = type === "hidden";
  const isChoice = type === "checkbox" || type === "radio";

  return (
    <input
      ref={ref}
      type={type}
      aria-invalid={ariaInvalid ?? (error ? true : undefined)}
      className={
        isHidden
          ? className
          : isChoice
            ? `size-4 shrink-0 cursor-pointer accent-primary disabled:cursor-not-allowed ${className}`
            : `${baseClassName} ${sizeClassNames[size] || sizeClassNames.md} focus:border-primary focus:ring-2 focus:ring-primary-subtle ${error ? "border-danger focus:border-danger focus:ring-danger/15" : ""} ${className}`
      }
      {...props}
    />
  );
});

export default Input;
