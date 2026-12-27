import Link from "next/link";
import Carousel from "@/components/shared/Carousel";
import BannerImage from "@/components/store/home/BannerImage";

export default function HeroSlider({
  banners = [],
  className = "lg:col-span-2",
}) {
  if (!banners.length) return null;

  return (
    <div
      className={`min-w-0 overflow-hidden rounded-md bg-surface-muted ${className}`}
    >
      <Carousel
        ariaLabel="Featured banners"
        autoPlay
        pauseOnHover
        draggable
        showDots
        overlayDots
        overlayControls
        itemClassName="w-full shrink-0"
        trackClassName="gap-0"
      >
        {banners.map((banner, index) => {
          const slide = (
            <div className="relative min-h-80 overflow-hidden bg-surface-muted sm:min-h-96">
              <BannerImage
                banner={banner}
                priority={index === 0}
                sizes="(max-width: 1023px) 100vw, 66vw"
              />
            </div>
          );

          return banner.href ? (
            <Link
              key={String(banner._id)}
              href={banner.href}
              aria-label={banner.title || banner.alt || "Explore HajjiCare"}
              className="block"
            >
              {slide}
            </Link>
          ) : (
            <div key={String(banner._id)}>{slide}</div>
          );
        })}
      </Carousel>
    </div>
  );
}
