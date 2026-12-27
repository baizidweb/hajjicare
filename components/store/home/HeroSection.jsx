import Image from "next/image";
import Link from "next/link";
import Carousel from "@/components/shared/Carousel";

function BannerImage({ banner, priority = false, sizes }) {
  if (!banner?.image) return null;

  return (
    <picture className="absolute inset-0">
      {banner.mobileImage ? (
        <source media="(max-width: 767px)" srcSet={banner.mobileImage} />
      ) : null}
      <Image
        src={banner.image}
        alt={banner.alt || banner.title || "HajjiCare banner"}
        fill
        unoptimized
        priority={priority}
        sizes={sizes}
        className="object-cover"
      />
    </picture>
  );
}

export default function HeroSection({ heroBanners = [], offerBanner }) {
  if (!heroBanners.length && !offerBanner) return null;

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {heroBanners.length ? (
        <div className="min-w-0 overflow-hidden rounded-md bg-surface-muted lg:col-span-2">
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
            {heroBanners.map((banner, index) => {
              const content = (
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
                  {content}
                </Link>
              ) : (
                <div key={String(banner._id)}>{content}</div>
              );
            })}
          </Carousel>
        </div>
      ) : null}

      {offerBanner ? (
        <Link
          href={offerBanner.href || "/shop"}
          aria-label={offerBanner.title || offerBanner.alt || "Explore offers"}
          className="relative block min-h-64 overflow-hidden rounded-md bg-primary-subtle lg:aspect-square"
        >
          <BannerImage
            banner={offerBanner}
            sizes="(max-width: 1023px) 100vw, 33vw"
          />
        </Link>
      ) : null}
    </section>
  );
}
