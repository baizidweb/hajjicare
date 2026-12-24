import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Breadcrumb from "@/components/store/shared/Breadcrumb";
import SidebarFilter from "@/components/store/shared/SidebarFilter";
import Toolbar from "@/components/store/shared/Toolbar";
import ProductGrid from "@/components/store/shared/ProductGrid";
import Pagination from "@/components/store/shared/Pagination";
import { getBrandBySlug } from "@/services/brand/brand-service";
import { getProductFilters, getProductListing } from "@/services/product/product-listing-service";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const brand = await getBrandBySlug(slug);
  if (!brand) return { title: "Brand not found | HajjiCare" };
  return {
    title: brand.name + " | HajjiCare",
    description: brand.description || "Explore " + brand.name + " products at HajjiCare.",
    alternates: { canonical: "/brands/" + brand.slug },
  };
}

export default async function BrandPage({ params, searchParams }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const brand = await getBrandBySlug(slug);
  if (!brand) notFound();

  const selectedBrands = Array.isArray(query?.brand)
    ? query.brand
    : query?.brand
      ? [query.brand]
      : [];
  const options = { ...(query || {}), brand: [slug, ...selectedBrands] };
  const [filters, listing] = await Promise.all([
    getProductFilters(),
    getProductListing(options),
  ]);

  return (
    <main className="min-h-screen bg-store-background">
      <div className="store-container py-5 sm:py-7">
        <Breadcrumb
          className="mb-5"
          items={[
            { label: "Shop", href: "/shop" },
            { label: "Brands", href: "/shop" },
            { label: brand.name },
          ]}
        />
        <section className="relative isolate mb-7 flex min-h-32 items-center gap-5 overflow-hidden rounded-md bg-gradient-to-r from-brand-deep-green via-store-primary to-[#14734D] px-5 py-7 text-white sm:px-9">
          {brand.logo ? (
            <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-white p-2">
              <Image
                src={brand.logo}
                alt={brand.name}
                fill
                unoptimized
                className="object-contain p-2"
              />
            </div>
          ) : null}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-store-accent">
              HajjiCare Brand
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              {brand.name}
            </h1>
            {brand.description ? (
              <p className="mt-1 text-xs text-white/75">{brand.description}</p>
            ) : null}
          </div>
        </section>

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
