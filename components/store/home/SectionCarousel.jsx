import Carousel from "@/components/shared/Carousel";

export default function SectionCarousel({
  children,
  ariaLabel = "Section items",
  itemClassName = "w-full shrink-0",
}) {
  return (
    <Carousel
      ariaLabel={ariaLabel}
      itemClassName={itemClassName}
    >
      {children}
    </Carousel>
  );
}
