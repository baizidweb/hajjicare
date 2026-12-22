import Breadcrumb from "@/components/shared/Breadcrumb";
import CatalogExperience from "@/components/store/catalog/CatalogExperience";
import { getCatalogFilters, getCatalogListing } from "@/services/catalog/catalog-service";

export const metadata = {
  title: "Shop Hajj, Umrah & Islamic Essentials | HajjiCare",
  description: "Explore Hajj and Umrah essentials, travel accessories and Islamic lifestyle products at HajjiCare.",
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
        <section className="relative isolate mb-6 overflow-hidden rounded-md bg-gradient-to-r from-brand-deep-green via-store-primary to-[#14734D] px-5 py-7 text-white sm:px-8 sm:py-9">
          <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-24 size-64 rotate-12 rounded-[2.5rem] border-[22px] border-white/[0.06]" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -bottom-40 size-72 rotate-12 rounded-[3rem] border-[26px] border-white/[0.05]" />
          <div className="relative max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-store-accent">HajjiCare Store</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Shop all products</h1>
            <p className="mt-2 max-w-xl text-xs leading-5 text-white/75 sm:text-sm">Find thoughtfully selected essentials for Hajj, Umrah and everyday Islamic living.</p>
          </div>
        </section>
        <CatalogExperience products={listing.products} pagination={listing.pagination} filters={filters} />
      </div>
    </main>
  );
}
