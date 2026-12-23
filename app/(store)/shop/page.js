import Breadcrumb from "@/components/store/shared/Breadcrumb";
import CatalogExperience from "@/components/store/shared/CatalogExperience";
import {
  getCatalogFilters,
  getCatalogListing,
} from "@/services/catalog/catalog-service";

export const metadata = {
  title: "Shop Hajj, Umrah & Islamic Essentials | HajjiCare",
  description:
    "Explore Hajj and Umrah essentials, travel accessories and Islamic lifestyle products at HajjiCare.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({ searchParams }) {
  const params = await searchParams;
  const [filters, listing] = await Promise.all([
    getCatalogFilters(),
    getCatalogListing(params || {}),
  ]);

  return (
    <main className="min-h-screen bg-store-background">
      <div className="store-container py-5 sm:py-7">
        <Breadcrumb className="mb-5" items={[{ label: "Shop" }]} />
        <CatalogExperience
          products={listing.products}
          pagination={listing.pagination}
          filters={filters}
        />
      </div>
    </main>
  );
}
