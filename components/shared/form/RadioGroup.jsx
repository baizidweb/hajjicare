"use client";

import Input from "./Input";

export default function RadioGroup({
  name,
  value,
  onChange,
  options = [],
  legend,
  direction = "column",
  disabled = false,
  className = "",
}) {
  return (
    <fieldset className={className} disabled={disabled}>
      {legend && (
        <legend className="mb-2 text-small font-semibold text-foreground">
          {legend}
        </legend>
      )}

      <div className={direction === "row" ? "flex flex-wrap gap-4" : "grid gap-3"}>
        {options.map((option) => (
          <label
            key={option.value}
            className="inline-flex cursor-pointer items-center gap-2 text-small text-foreground has-[:disabled]:cursor-not-allowed"
          >
            <Input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange?.(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
