import Image from "next/image";
import Link from "next/link";
import { ArrowRight, PackageSearch } from "lucide-react";
import ProductCard from "@/components/shared/ProductCard";
import { getActiveCategories } from "@/services/category/management";
import { getProductListing } from "@/services/product/listing";
import { getFeaturedProducts } from "@/services/product/queries";

export const metadata = {
  title: "HajjiCare | Hajj, Umrah & Islamic Essentials",
  description:
    "Shop thoughtfully selected Hajj, Umrah and Islamic lifestyle essentials at HajjiCare.",
};

function SectionHeading({ eyebrow, title, href, linkLabel = "View all" }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
      <div>
        <p className="text-small font-semibold text-primary">{eyebrow}</p>
        <h2 className="mt-1 text-section-title font-semibold tracking-tight text-foreground">
          {title}
        </h2>
      </div>
      {href ? (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-2 text-small font-semibold text-primary transition-colors hover:text-primary-hover"
        >
          {linkLabel}
          <ArrowRight size={16} />
        </Link>
      ) : null}
    </div>
  );
}

function ProductSection({ title, eyebrow, products, href }) {
  if (!products?.length) return null;

  return (
    <section className="mt-12 sm:mt-16">
      <SectionHeading eyebrow={eyebrow} title={title} href={href} />
      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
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

function CategorySection({ categories }) {
  if (!categories.length) return null;

  return (
    <section className="mt-12 sm:mt-16">
      <SectionHeading
        eyebrow="Explore our collection"
        title="Shop by category"
        href="/shop"
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6">
        {categories.map((category) => (
          <Link
            key={category.slug}
            href={"/collections/" + category.slug}
            className="group min-w-0 overflow-hidden rounded-md border border-border bg-surface transition-colors hover:border-primary/40"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-surface-muted">
              {category.image ? (
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  unoptimized
                  sizes="(max-width: 639px) 46vw, (max-width: 1023px) 30vw, 16vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-muted">
                  <PackageSearch size={32} strokeWidth={1.4} />
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 px-3 py-3 sm:px-4">
              <h3 className="line-clamp-2 text-small font-semibold text-foreground transition-colors group-hover:text-primary">
                {category.name}
              </h3>
              <ArrowRight
                size={16}
                className="shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-primary"
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default async function Home() {
  const categories = await getActiveCategories();
  const rootCategories = categories.filter((item) => !item.parent).slice(0, 6);
  const hajjCategory = rootCategories.find((item) => /hajj|umrah/i.test(item.name));

  const [featured, categoryListings] = await Promise.all([
    getFeaturedProducts(12),
    Promise.all(
      rootCategories.map((category) =>
        getProductListing({ category: category.slug, limit: 6 }),
      ),
    ),
  ]);

  return (
    <div className="bg-background">
      <div className="store-container pb-12 pt-5 sm:pb-16 sm:pt-8">
        <section className="relative isolate overflow-hidden rounded-md bg-deep-green text-inverse">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 hidden w-2/5 bg-primary opacity-40 lg:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 size-64 rotate-12 rounded-md border border-inverse/10 sm:size-80"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -top-12 size-48 rotate-12 rounded-md border border-inverse/10 sm:size-64"
          />
          <div className="relative grid items-center gap-8 px-5 py-10 sm:px-9 sm:py-14 lg:grid-cols-5 lg:px-12 lg:py-16">
            <div className="lg:col-span-3">
              <p className="text-small font-semibold tracking-wide text-accent">
                Your journey, thoughtfully prepared
              </p>
              <h1 className="mt-3 max-w-2xl text-page-title font-bold leading-tight text-inverse sm:text-display">
                Everything you need for a meaningful journey.
              </h1>
              <p className="mt-4 max-w-xl text-body leading-7 text-inverse/75">
                Discover carefully selected Hajj, Umrah and Islamic lifestyle
                essentials — all in one trusted place.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/shop"
                  className="inline-flex h-11 items-center gap-2 rounded-md bg-inverse px-5 text-small font-semibold text-deep-green transition-colors hover:bg-background-secondary"
                >
                  Explore the shop
                  <ArrowRight size={16} />
                </Link>
                <Link
                  href={hajjCategory ? "/collections/" + hajjCategory.slug : "/shop"}
                  className="inline-flex h-11 items-center rounded-md border border-inverse/30 px-5 text-small font-semibold text-inverse transition-colors hover:bg-inverse/10"
                >
                  Hajj & Umrah essentials
                </Link>
              </div>
            </div>
            <div className="relative hidden min-h-52 items-center justify-center lg:col-span-2 lg:flex">
              <div className="relative flex size-56 rotate-12 items-center justify-center rounded-md border border-inverse/15">
                <div className="flex size-40 items-center justify-center rounded-md border border-accent/50">
                  <div className="flex size-28 -rotate-12 items-center justify-center rounded-md bg-inverse/10">
                    <span className="font-arabic text-5xl text-accent">بِسْمِ اللَّهِ</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <CategorySection categories={rootCategories} />

        <ProductSection
          eyebrow="Handpicked for you"
          title="Featured products"
          products={featured}
          href="/shop?sort=featured"
        />

        {rootCategories.map((category, index) => (
          <ProductSection
            key={category.slug}
            eyebrow="Explore more"
            title={category.name}
            products={categoryListings[index]?.products || []}
            href={"/collections/" + category.slug}
          />
        ))}

        <section className="mt-12 flex flex-col items-start justify-between gap-5 rounded-md border border-border bg-surface px-5 py-7 sm:mt-16 sm:flex-row sm:items-center sm:px-8 sm:py-9">
          <div className="max-w-2xl">
            <p className="text-small font-semibold text-primary">
              Ready for your next step?
            </p>
            <h2 className="mt-1 text-section-title font-semibold tracking-tight text-foreground">
              Find the essentials for your sacred journey.
            </h2>
            <p className="mt-2 text-small leading-6 text-muted">
              Browse practical items selected for Hajj, Umrah and everyday
              worship.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-md bg-primary px-5 text-small font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            Shop now
            <ArrowRight size={16} />
          </Link>
        </section>
      </div>
    </div>
  );
}
