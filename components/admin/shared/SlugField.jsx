"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { createSlug } from "@/lib/utils/slug";

export default function SlugField({
  id,
  label = "URL slug",
  value,
  onChange,
  sourceValue,
  helperText = "Auto-generated from the name. You can edit it anytime.",
  placeholder = "your-url-slug",
}) {
  const [manual, setManual] = useState(Boolean(value));

  useEffect(() => {
    if (!manual) onChange(createSlug(sourceValue));
  }, [sourceValue, manual, onChange]);

  function regenerate() {
    setManual(false);
    onChange(createSlug(sourceValue));
  }

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label htmlFor={id} className="block text-xs font-semibold text-store-text-secondary">{label}</label>
        <button type="button" onClick={regenerate} className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-semibold text-store-primary transition-colors hover:text-brand-deep-green">
          <RefreshCw size={11} /> Regenerate
        </button>
      </div>
      <input
        id={id}
        name="slug"
        value={value}
        onChange={(event) => {
          setManual(true);
          onChange(createSlug(event.target.value));
        }}
        maxLength={120}
        placeholder={placeholder}
        className="h-11 w-full rounded-md border border-store-border bg-white px-3 text-sm text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15"
      />
      <p className="mt-1 text-[10px] leading-4 text-store-muted">{helperText}</p>
    </div>
  );
}
