import Image from "next/image";
import Link from "next/link";

export default function SectionBanner({ banner }) {
  if (!banner?.image) return null;

  const content = (
    <div className="home-section-banner relative overflow-hidden rounded-md bg-surface-muted">
      <picture className="absolute inset-0">
        {banner.mobileImage ? (
          <source media="(max-width: 767px)" srcSet={banner.mobileImage} />
        ) : null}
        <Image
          src={banner.image}
          alt={banner.alt || banner.title || "HajjiCare collection banner"}
          fill
          unoptimized
          sizes="100vw"
          className="object-cover"
        />
      </picture>
    </div>
  );

  return banner.href ? (
    <section className="mt-12 sm:mt-16">
      <Link
        href={banner.href}
        aria-label={banner.title || banner.alt || "Explore collection"}
        className="block"
      >
        {content}
      </Link>
    </section>
  ) : (
    <section className="mt-12 sm:mt-16">{content}</section>
  );
}
