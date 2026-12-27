import Link from "next/link";
import BannerImage from "@/components/store/home/BannerImage";

export default function OfferBanner({ banner, className = "lg:aspect-square" }) {
  if (!banner?.image) return null;

  return (
    <Link
      href={banner.href || "/shop"}
      aria-label={banner.title || banner.alt || "Explore offers"}
      className={`relative block min-h-64 overflow-hidden rounded-md bg-primary-subtle ${className}`}
    >
      <BannerImage
        banner={banner}
        sizes="(max-width: 1023px) 100vw, 33vw"
      />
    </Link>
  );
}
