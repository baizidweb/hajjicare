"use client";

import Input from "./Input";

export default function Checkbox({ className = "", ...props }) {
  return (
    <Input
      type="checkbox"
      className={`rounded border-border ${className}`}
      {...props}
    />
  );
}
