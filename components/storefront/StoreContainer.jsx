export default function StoreContainer({
  as: Component = "div",
  className = "",
  children,
}) {
  return (
    <Component className={`store-container ${className}`}>
      {children}
    </Component>
  );
}
