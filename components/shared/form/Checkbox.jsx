"use client";

import { forwardRef } from "react";

const Checkbox = forwardRef(function Checkbox(
  { className = "", children, ...props },
  ref,
) {
  return (
    <label className={`inline-flex cursor-pointer items-center gap-2 text-small text-foreground has-[:disabled]:cursor-not-allowed ${className}`}>
      <input
        ref={ref}
        type="checkbox"
        className="size-4 shrink-0 cursor-pointer rounded border-border accent-primary disabled:cursor-not-allowed"
        {...props}
      />
      {children}
    </label>
  );
});

export default Checkbox;
