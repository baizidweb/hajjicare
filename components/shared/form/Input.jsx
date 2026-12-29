"use client";

import { forwardRef } from "react";

const sizes = {
  sm: "h-10",
  md: "h-11",
  lg: "h-12",
};

const inputClassName =
  "w-full rounded-md border border-border bg-surface px-3 text-small text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary-subtle disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70";

const choiceClassName =
  "size-4 shrink-0 cursor-pointer accent-primary disabled:cursor-not-allowed";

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

  const classes = isHidden
    ? className
    : isChoice
      ? `${choiceClassName} ${className}`
      : `${inputClassName} ${sizes[size] || sizes.md} ${error ? "border-danger focus:border-danger focus:ring-danger/15" : ""} ${className}`;

  return (
    <input
      ref={ref}
      type={type}
      aria-invalid={ariaInvalid ?? (error ? true : undefined)}
      className={classes}
      {...props}
    />
  );
});

export default Input;
