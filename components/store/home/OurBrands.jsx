import Image from "next/image";
import Link from "next/link";
import { Award } from "lucide-react";
import Carousel from "@/components/shared/Carousel";
import SectionHeading from "@/components/store/home/SectionHeading";

export default function OurBrands({ brands = [] }) {
  if (!brands.length) return null;

  return (
    <section className="mt-12 sm:mt-16">
      <SectionHeading title="Our Brands" href="/brands" />

      <Carousel
        ariaLabel="Our brands"
        itemClassName="w-36 pr-3 sm:w-44 sm:pr-4"
      >
        {brands.map((brand) => (
          <Link
            key={String(brand._id)}
            href={"/brands/" + brand.slug}
            aria-label={"Explore " + brand.name}
            className="group flex min-h-28 items-center justify-center rounded-md border border-border bg-surface px-5 py-4 transition-colors hover:border-primary-subtle"
          >
            {brand.logo ? (
              <div className="relative h-16 w-full">
                <Image
                  src={brand.logo}
                  alt={brand.name}
                  fill
                  unoptimized
                  sizes="176px"
                  className="object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-center">
                <Award size={24} strokeWidth={1.5} className="text-primary" />
                <span className="text-small font-semibold text-foreground">
                  {brand.name}
                </span>
              </div>
            )}
          </Link>
        ))}
      </Carousel>
    </section>
  );
}
