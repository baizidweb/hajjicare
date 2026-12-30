// components/ui/form/Checkbox.jsx
// FormField ইচ্ছাকৃতভাবে ব্যবহার হয়নি — checkbox-এর layout আলাদা (label পাশে, উপরে না),
// জোর করে common wrapper-এ গুঁজলে কোডই বরং জটিল হতো।
export default function Checkbox({
  label,
  id,
  error,
  ref,
  className = "",
  ...props
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id={id}
          ref={ref}
          aria-invalid={!!error}
          className={`h-4 w-4 rounded border-border accent-primary ${className}`}
          {...props}
        />
        {label && (
          <label htmlFor={id} className="text-sm text-foreground">
            {label}
          </label>
        )}
      </div>
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
