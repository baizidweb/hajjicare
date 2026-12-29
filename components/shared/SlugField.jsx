"use client";

import { useEffect, useState } from "react";
import { createSlug } from "@/utils/slug";
import { Input } from "@/components/shared/form";

export default function SlugField({
  id,
  label = "URL slug",
  value,
  onChange,
  sourceValue,
  helperText = "Automatically generated from the name. You can edit it if needed.",
  placeholder = "your-url-slug",
}) {
  const [manual, setManual] = useState(Boolean(value));

  useEffect(() => {
    if (!manual) onChange(createSlug(sourceValue));
  }, [sourceValue, manual, onChange]);

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-small font-semibold text-secondary">{label}</label>
      <Input
        id={id}
        name="slug"
        value={value}
        onChange={(event) => {
          setManual(true);
          onChange(createSlug(event.target.value));
        }}
        maxLength={120}
        placeholder={placeholder}
        
      />
      <p className="mt-1 text-small leading-5 text-muted">{helperText}</p>
    </div>
  );
}
