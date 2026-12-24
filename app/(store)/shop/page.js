import { Suspense } from "react";
import Breadcrumb from "@/components/store/shared/Breadcrumb";
import SidebarFilter from "@/components/store/shared/SidebarFilter";
import Toolbar from "@/components/store/shared/Toolbar";
import ProductGrid from "@/components/store/shared/ProductGrid";
import Pagination from "@/components/store/shared/Pagination";
import {
  getProductFilters,
  getProductListing,
} from "@/services/product/product-listing-service";

export const metadata = {
  title: "Shop Hajj, Umrah & Islamic Essentials | HajjiCare",
  description:
    "Explore Hajj and Umrah essentials, travel accessories and Islamic lifestyle products at HajjiCare.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({ searchParams }) {
  const params = await searchParams;
  const [filters, listing] = await Promise.all([
    getProductFilters(),
    getProductListing(params || {}),
  ]);

  return (
    <main className="min-h-screen bg-store-background">
      <div className="store-container py-5 sm:py-7">
        <Breadcrumb className="mb-5" items={[{ label: "Shop" }]} />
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
                view={params?.view === "list" ? "list" : "grid"}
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
