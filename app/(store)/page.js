import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/shared/ProductCard";
import { getActiveCategories } from "@/services/category/management";
import { getProductListing } from "@/services/product/listing";
import { getFeaturedProducts } from "@/services/product/queries";

export const metadata = {
  title: "HajjiCare | Hajj, Umrah & Islamic Essentials",
  description:
    "Shop thoughtfully selected Hajj, Umrah and Islamic lifestyle essentials at HajjiCare.",
};

function ProductSection({ title, products, href }) {
  if (!products.length) return null;

  return (
    <section className="mt-10 sm:mt-14">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-store-primary">
            Curated for you
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-store-foreground sm:text-2xl">
            {title}
          </h2>
        </div>
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-store-primary hover:text-brand-deep-green"
        >
          View all <ArrowRight size={14} />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
        {products.map((product) => (
          <ProductCard
            key={String(product._id)}
            product={{ ...product, _id: String(product._id) }}
          />
        ))}
      </div>
    </section>
  );
}

export default async function Home() {
  // Homepage-er jonno category o featured product data load kori.
  const categories = await getActiveCategories();
  const rootCategories = categories.filter((item) => !item.parent).slice(0, 4);

  // Independent product queries parallel-e run kori, jate response time kome.
  const [featured, categoryListings] = await Promise.all([
    getFeaturedProducts(8),
    Promise.all(
      rootCategories.map((category) =>
        getProductListing({ category: category.slug, limit: 6 }),
      ),
    ),
  ]);

  return (
    <main className="min-h-screen bg-store-background">
      <div className="store-container py-5 sm:py-8">
        <section className="relative isolate overflow-hidden rounded-md bg-gradient-to-r from-brand-deep-green via-store-primary to-[#14734D] px-5 py-10 text-white sm:px-9 sm:py-14 lg:px-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-24 size-72 rotate-12 rounded-md border-[26px] border-white/[0.06]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-36 -bottom-40 size-64 rotate-12 rounded-md border-[22px] border-white/[0.05]"
          />
          <div className="relative max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-store-accent">
              HajjiCare — Your trusted companion
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Prepare for your sacred journey.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
              Explore thoughtful essentials for Hajj, Umrah and everyday Islamic
              living.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-md border border-white/25 bg-white/10 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              Explore the shop <ArrowRight size={15} />
            </Link>
          </div>
        </section>

        <ProductSection
          title="Featured products"
          products={featured}
          href="/shop?sort=featured"
        />
        {rootCategories.map((category, index) => (
          <ProductSection
            key={category.slug}
            title={category.name}
            products={categoryListings[index]?.products || []}
            href={"/collections/" + category.slug}
          />
        ))}
      </div>
    </main>
  );
}
