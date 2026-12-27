import Image from "next/image";

export default function BannerImage({
  banner,
  priority = false,
  sizes = "100vw",
}) {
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
