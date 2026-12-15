export default function StoreContainer({
  as: Component = "div",
  className = "",
  children,
}) {
  return (
    <Component
      className={`mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1600px] 2xl:px-10 min-[1920px]:max-w-[1760px] min-[2560px]:max-w-[2080px] ${className}`}
    >
      {children}
    </Component>
  );
}
