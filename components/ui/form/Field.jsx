// components/ui/form/FormField.jsx
// label + error message + a11y wiring — এই একটা জায়গায় থাকায়
// Input/TextArea/Select প্রতিটাতে আলাদা করে এই লজিক লিখতে হয় না।
export default function Field({ label, id, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}