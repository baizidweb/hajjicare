// components/ui/form/RadioGroup.jsx
// একাধিক radio option একটা group হিসেবে কাজ করে, তাই single Radio না বানিয়ে
// সরাসরি RadioGroup বানানো হলো — এটাই বাস্তবে যেভাবে ব্যবহার হয়।
export default function RadioGroup({
  label,
  name,
  error,
  options = [], // [{ value, label }]
  value,
  onChange,
  className = "",
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      {label && <legend className="text-sm font-medium text-foreground">{label}</legend>}
      <div className={`flex flex-col gap-1.5 ${className}`}>
        {options.map((opt) => {
          const id = `${name}-${opt.value}`;
          return (
            <div key={opt.value} className="flex items-center gap-2">
              <input
                type="radio"
                id={id}
                name={name}
                value={opt.value}
                checked={value === opt.value}
                onChange={onChange}
                aria-invalid={!!error}
                className="h-4 w-4 border-border accent-primary"
              />
              <label htmlFor={id} className="text-sm text-foreground">
                {opt.label}
              </label>
            </div>
          );
        })}
      </div>
      {error && <p className="text-xs text-danger">{error}</p>}
    </fieldset>
  );
}