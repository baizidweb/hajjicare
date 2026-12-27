import Image from "next/image";
import Link from "next/link";
import Carousel from "@/components/shared/Carousel";

export default function HeroSection({ products = [], offerCategory }) {
  const slides = products.slice(0, 3);
  const offerProduct = products[3] || products[0];
  const offerImage = offerProduct?.images?.[0];
  const offerImageUrl = typeof offerImage?.url === "string" && offerImage.url.trim() ? offerImage.url : null;

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="min-w-0 overflow-hidden rounded-md bg-surface-muted lg:col-span-2">
        <Carousel
          ariaLabel="Featured banners"
          autoPlay
          showDots
          itemClassName="w-full"
          trackClassName="gap-0"
        >
          {slides.map((product, index) => {
            const image = product?.images?.[0];
            const imageUrl = typeof image?.url === "string" && image.url.trim() ? image.url : null;

            return (
              <div
                key={product ? String(product._id) : `hero-${index}`}
                className="relative min-h-80 overflow-hidden bg-surface-muted sm:min-h-96"
              >
                {imageUrl ? (
                  <Image
                    src={imageUrl}
                    alt={image.alt || product.name}
                    fill
                    unoptimized
                    priority={index === 0}
                    loading={index === 0 ? "eager" : "lazy"}
                    sizes="(max-width: 1023px) 100vw, 66vw"
                    className="object-cover"
                  />
                ) : null}
              </div>
            );
          })}
        </Carousel>
      </div>

      <Link
        href={offerCategory ? `/collections/${offerCategory.slug}` : "/shop"}
        aria-label="Explore offers"
        className="group relative block aspect-square min-h-64 overflow-hidden rounded-md bg-primary-subtle"
      >
        {offerImageUrl ? (
          <Image
            src={offerImageUrl}
            alt={offerImage.alt || offerProduct.name}
            fill
            unoptimized
            sizes="(max-width: 1023px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : null}
      </Link>
    </section>
  );
}
