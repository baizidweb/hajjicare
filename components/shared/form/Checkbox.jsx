"use client";

import { forwardRef } from "react";
import Input from "./Input";

const Checkbox = forwardRef(function Checkbox(
  { className = "", ...props },
  ref,
) {
  return (
    <Input
      ref={ref}
      type="checkbox"
      className={`rounded border-border ${className}`}
      {...props}
    />
  );
});

export default Checkbox;
