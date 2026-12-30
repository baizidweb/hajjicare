// components/ui/Icon/Icon.jsx
// lucide-react icon সরাসরি ব্যবহার না করে এই wrapper দিয়ে —
// যাতে size/strokeWidth সব জায়গায় সমান থাকে, আলাদা করে না লিখতে হয়।
export default function Icon({
  icon: IconComponent,
  size = 18,
  className = "",
  ...props
}) {
  return (
    <IconComponent
      size={size}
      strokeWidth={1.75}
      className={className}
      aria-hidden="true" // decorative — পাশে টেক্সট/label আলাদা থাকবে
      {...props}
    />
  );
}
