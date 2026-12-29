"use client";

import { forwardRef } from "react";

const Textarea = forwardRef(function Textarea(
  {
    className = "",
    error = false,
    "aria-invalid": ariaInvalid,
    ...props
  },
  ref,
) {
  return (
    <textarea
      ref={ref}
      aria-invalid={ariaInvalid ?? (error ? true : undefined)}
      className={`w-full resize-y rounded-md border border-border bg-surface px-3 py-2.5 text-small leading-5 text-foreground placeholder:text-muted outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary-subtle disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70 ${error ? "border-danger focus:border-danger focus:ring-danger/15" : ""} ${className}`}
      {...props}
    />
  );
});

export default Textarea;
