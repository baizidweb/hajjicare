import Image from "next/image";
import Link from "next/link";
import { ArrowRight, PackageSearch } from "lucide-react";
import SectionCarousel from "@/components/store/home/SectionCarousel";
import SectionHeading from "@/components/store/home/SectionHeading";

export default function FeaturedCategories({ categories = [] }) {
  if (!categories.length) return null;

  return (
    <section className="mt-12 sm:mt-16">
      <SectionHeading
        eyebrow="Explore our collection"
        title="Featured categories"
        href="/shop"
      />

      <SectionCarousel
        ariaLabel="Featured categories"
        itemClassName="w-[clamp(8.5rem,28vw,11rem)] pr-3 sm:w-44 sm:pr-4"
      >
        {categories.map((category) => {
          const imageUrl =
            typeof category.image === "string" && category.image.trim()
              ? category.image
              : null;

          return (
            <Link
              key={category.slug}
              href={"/collections/" + category.slug}
              className="group block min-w-0"
            >
              <div className="relative aspect-square overflow-hidden rounded-md bg-surface-muted">
                {imageUrl ? (
                  <Image
                    src={imageUrl}
                    alt={category.name}
                    fill
                    unoptimized
                    sizes="(max-width: 639px) 144px, 176px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted">
                    <PackageSearch size={32} strokeWidth={1.4} />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-3">
                <h3 className="line-clamp-2 text-small font-semibold text-foreground transition-colors group-hover:text-primary">
                  {category.name}
                </h3>
                <ArrowRight
                  size={16}
                  className="shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-primary"
                />
              </div>
            </Link>
          );
        })}
      </SectionCarousel>
    </section>
  );
}
