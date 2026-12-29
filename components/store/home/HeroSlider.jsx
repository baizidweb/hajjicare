import Link from "next/link";
import Carousel from "@/components/shared/Carousel";
import BannerImage from "@/components/store/home/BannerImage";

export default function HeroSlider({ banners = [], className = "" }) {
  if (!banners.length) return null;

  return (
    <div
      className={`relative min-w-0 aspect-[14/5] overflow-hidden rounded-md bg-surface-muted lg:aspect-[27/10] [&>div]:h-full [&>div>div]:h-full [&>div>div>div]:h-full [&>div>div>div>*]:h-full ${className}`}
    >
      <Carousel
        ariaLabel="Featured banners"
        autoPlay
        pauseOnHover
        draggable
        showDots
        overlayDots
        overlayControls
        itemClassName="h-full w-full shrink-0"
        trackClassName="h-full gap-0"
      >
        {banners.map((banner, index) => {
          const slide = (
            <div className="relative h-full min-h-0 overflow-hidden bg-surface-muted">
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
              className="block h-full"
            >
              {slide}
            </Link>
          ) : (
            <div key={String(banner._id)} className="h-full">
              {slide}
            </div>
          );
        })}
      </Carousel>
    </div>
  );
}
