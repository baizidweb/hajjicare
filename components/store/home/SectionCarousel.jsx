import Carousel from "@/components/ui/Carousel";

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
