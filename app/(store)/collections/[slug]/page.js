import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/shared/Breadcrumb";
import CatalogExperience from "@/components/store/catalog/CatalogExperience";
import { getCatalogFilters, getCatalogListing } from "@/services/catalog/catalog-service";
import { getCategoryCollectionBySlug } from "@/services/catalog/category-service";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const collection = await getCategoryCollectionBySlug(slug);
  if (!collection) return { title: "Category not found | HajjiCare" };
  return {
    title: collection.category.name + " | HajjiCare",
    description: collection.category.description || "Explore " + collection.category.name + " products at HajjiCare.",
    alternates: { canonical: "/collections/" + collection.category.slug },
  };
}

export default async function CollectionPage({ params, searchParams }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const collection = await getCategoryCollectionBySlug(slug);
  if (!collection) notFound();

  const options = { ...(query || {}), category: [slug, ...(Array.isArray(query?.category) ? query.category : query?.category ? [query.category] : [])] };
  const [filters, listing] = await Promise.all([getCatalogFilters(), getCatalogListing(options)]);
  const { category, subcategories } = collection;

  return (
    <main className="min-h-screen bg-store-background">
      <div className="store-container py-5 sm:py-7">
        <Breadcrumb className="mb-5" items={[{ label: "Shop", href: "/shop" }, { label: category.name }]} />
        <section className="relative isolate mb-7 overflow-hidden rounded-md bg-gradient-to-r from-brand-deep-green via-store-primary to-[#14734D] px-5 py-8 text-white sm:px-9 sm:py-10">
          {category.image ? <Image src={category.image} alt="" fill priority unoptimized sizes="100vw" className="object-cover opacity-20" /> : null}
          <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-24 size-64 rotate-12 rounded-[2.5rem] border-[22px] border-white/[0.06]" />
          <div className="relative max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-store-accent">HajjiCare Collection</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{category.name}</h1>
            <p className="mt-2 text-xs leading-5 text-white/75 sm:text-sm">{category.description || "Explore our selected " + category.name.toLowerCase() + " essentials."}</p>
          </div>
        </section>
        {subcategories.length ? <nav aria-label="Subcategories" className="mb-6 flex flex-wrap gap-2">{subcategories.map((item) => <Link key={item.slug} href={"/collections/" + item.slug} className="rounded-md border border-store-border bg-white px-3 py-2 text-xs font-semibold text-store-text-secondary transition-colors hover:border-store-primary hover:text-store-primary">{item.name}</Link>)}</nav> : null}
        <CatalogExperience products={listing.products} pagination={listing.pagination} filters={filters} />
      </div>
    </main>
  );
}
