import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/shared/ProductCard";
import SectionCarousel from "@/components/store/home/SectionCarousel";
import SectionHeading from "@/components/store/home/SectionHeading";

export default function CategorySection({ section }) {
  const category = section?.category;
  const products = section?.products || [];

  if (!category || !products.length) return null;

  return (
    <section className="mt-12 sm:mt-16">
      <SectionHeading
        eyebrow="Explore more"
        title={section.title || category.name}
        href={"/collections/" + category.slug}
      />
      <SectionCarousel
        ariaLabel={section.title || category.name + " products"}
        itemClassName="w-[clamp(9.5rem,43vw,13rem)] pr-3 sm:w-60 sm:pr-4"
      >
        {products.map((product) => (
          <ProductCard
            key={String(product._id)}
            product={{ ...product, _id: String(product._id) }}
          />
        ))}
      </SectionCarousel>
      <div className="mt-4 flex justify-end">
        <Link
          href={"/collections/" + category.slug}
          className="inline-flex items-center gap-2 text-small font-semibold text-primary transition-colors hover:text-primary-hover"
        >
          Shop {section.title || category.name}
          <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
