"use client";

import { forwardRef } from "react";

const Checkbox = forwardRef(function Checkbox(
  { className = "", ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      type="checkbox"
      className={`size-4 shrink-0 cursor-pointer rounded border-border accent-primary disabled:cursor-not-allowed ${className}`}
      {...props}
    />
  );
});

export default Checkbox;
