import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Breadcrumb from "@/components/store/shared/Breadcrumb";
import SidebarFilter from "@/components/store/shared/SidebarFilter";
import Toolbar from "@/components/store/shared/Toolbar";
import ProductGrid from "@/components/store/shared/ProductGrid";
import Pagination from "@/components/store/shared/Pagination";
import { getProductFilters, getProductListing } from "@/services/product/product-listing-service";
import { getCategoryCollectionBySlug } from "@/services/category/category-service";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getCategoryCollectionBySlug(slug);
  if (!data) return { title: "Category not found | HajjiCare" };
  return {
    title: data.category.seoTitle || data.category.name + " | HajjiCare",
    description: data.category.seoDescription || data.category.description || "Explore " + data.category.name + " products at HajjiCare.",
    alternates: { canonical: "/collections/" + data.category.slug },
  };
}

export default async function CollectionPage({ params, searchParams }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const data = await getCategoryCollectionBySlug(slug);
  if (!data) notFound();

  const extraCategories = Array.isArray(query?.category)
    ? query.category
    : query?.category
      ? [query.category]
      : [];
  const options = { ...(query || {}), category: [slug, ...extraCategories] };
  const [filters, listing] = await Promise.all([
    getProductFilters(),
    getProductListing(options),
  ]);
  const { category, subcategories } = data;

  return (
    <main className="min-h-screen bg-store-background">
      <div className="store-container py-5 sm:py-7">
        <Breadcrumb
          className="mb-5"
          items={[
            { label: "Shop", href: "/shop" },
            { label: category.name },
          ]}
        />
        <section className="relative isolate mb-7 overflow-hidden rounded-md bg-gradient-to-r from-brand-deep-green via-store-primary to-[#14734D] px-5 py-8 text-white sm:px-9 sm:py-10">
          {category.image ? (
            <Image
              src={category.image}
              alt=""
              fill
              priority
              unoptimized
              sizes="100vw"
              className="object-cover opacity-20"
            />
          ) : null}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-24 size-64 rotate-12 rounded-md border-[22px] border-white/[0.06]"
          />
          <div className="relative max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-store-accent">
              HajjiCare Collection
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              {category.name}
            </h1>
            <p className="mt-2 text-xs leading-5 text-white/75 sm:text-sm">
              {category.description ||
                "Explore our selected " +
                  category.name.toLowerCase() +
                  " essentials."}
            </p>
          </div>
        </section>

        {subcategories.length ? (
          <nav
            aria-label="Subcategories"
            className="mb-6 flex flex-wrap gap-2"
          >
            {subcategories.map((item) => (
              <Link
                key={item.slug}
                href={"/collections/" + item.slug}
                className="rounded-md border border-store-border bg-white px-3 py-2 text-xs font-semibold text-store-text-secondary transition-colors hover:border-store-primary hover:text-store-primary"
              >
                {item.name}
              </Link>
            ))}
          </nav>
        ) : null}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[230px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)]">
          <Suspense fallback={<div className="hidden lg:block" />}>
            <SidebarFilter
              categories={filters.categories}
              brands={filters.brands}
              maxPrice={filters.maxPrice}
            />
          </Suspense>
          <section className="min-w-0">
            <Suspense fallback={null}>
              <Toolbar
                total={listing.pagination.total}
                page={listing.pagination.page}
                limit={listing.pagination.limit}
              />
            </Suspense>
            <div className="pt-5">
              <ProductGrid
                products={listing.products}
                view={query?.view === "list" ? "list" : "grid"}
              />
            </div>
            <div className="mt-8">
              <Pagination
                page={listing.pagination.page}
                totalPages={listing.pagination.totalPages}
              />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
