import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ProductGrid from "@/components/store/shared/ProductGrid";

export default function RelatedProducts({ products = [], categorySlug }) {
  if (!products.length) return null;

  return (
    <section className="mt-12 border-t border-store-border pt-8 sm:mt-16 sm:pt-10">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-store-primary">
            Keep exploring
          </p>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-store-foreground sm:text-2xl">
            Related products
          </h2>
        </div>
        {categorySlug ? (
          <Link
            href={"/collections/" + categorySlug}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-store-primary transition-colors hover:text-brand-deep-green"
          >
            View collection <ArrowUpRight size={14} />
          </Link>
        ) : null}
      </div>
      <ProductGrid products={products} />
    </section>
  );
}
