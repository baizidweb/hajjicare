import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight, PackageSearch } from "lucide-react";
import { getCategoryCollectionBySlug } from "@/services/catalog/category-service";

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const collection = await getCategoryCollectionBySlug(slug);

  if (!collection) return { title: "Category not found | HajjiCare" };

  return {
    title: `${collection.category.name} | HajjiCare`,
    description: collection.category.description ||
      `Explore ${collection.category.name} products at HajjiCare.`,
    alternates: { canonical: `/collections/${collection.category.slug}` },
  };
}

export default async function CollectionPage({ params }) {
  const { slug } = await params;
  const collection = await getCategoryCollectionBySlug(slug);

  if (!collection) notFound();

  const { category, subcategories, products, total } = collection;

  return (
    <main className="min-h-screen bg-store-background">
      <div className="store-container py-6 sm:py-8">
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs font-medium text-store-muted sm:text-sm">
          <Link href="/" className="transition-colors hover:text-store-primary">Home</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <Link href="/shop" className="transition-colors hover:text-store-primary">Shop</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page" className="truncate text-store-foreground">{category.name}</span>
        </nav>

        <section className="relative isolate overflow-hidden rounded-md border border-store-border bg-brand-deep-green">
          {category.image ? (
            <>
              <Image src={category.image} alt="" fill priority unoptimized sizes="100vw" className="object-cover" />
              <div className="absolute inset-0 z-0 bg-gradient-to-r from-brand-deep-green via-brand-deep-green/90 to-brand-deep-green/35" />
            </>
          ) : (
            <>
              <div className="absolute -right-16 -top-28 h-80 w-80 rounded-full border border-store-accent/20" />
              <div className="absolute -right-2 -top-14 h-56 w-56 rounded-full border border-store-accent/25" />
              <div className="absolute -bottom-36 right-1/4 h-64 w-64 rounded-full bg-white/5" />
            </>
          )}
          <div className="relative z-10 flex min-h-56 flex-col justify-center px-6 py-9 sm:min-h-64 sm:px-10 sm:py-12 lg:px-14">
            <span className="mb-4 inline-flex w-fit items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-store-accent">
              <span className="h-px w-7 bg-store-accent" />
              HajjiCare Collection
            </span>
            <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">{category.name}</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
              {category.description || `Explore our carefully selected ${category.name.toLowerCase()} essentials.`}
            </p>
            <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-white/85">
              <span className="h-1.5 w-1.5 rounded-full bg-store-accent" />
              {total} {total === 1 ? "product" : "products"} to explore
            </div>
          </div>
        </section>

        {subcategories.length > 0 && (
          <section className="mt-8 sm:mt-10" aria-labelledby="subcategory-heading">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-store-primary">Browse by category</p>
                <h2 id="subcategory-heading" className="mt-1 text-xl font-semibold tracking-tight text-store-foreground sm:text-2xl">Explore subcategories</h2>
              </div>
              <span className="text-xs font-medium text-store-muted">{subcategories.length} categories</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {subcategories.map((item) => (
                <Link key={item.slug} href={`/collections/${item.slug}`}
                  className="group flex min-h-16 items-center justify-between gap-3 rounded-md border border-store-border bg-store-surface px-4 py-3 transition-colors duration-200 hover:border-store-accent hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary">
                  <span className="text-sm font-semibold text-store-foreground transition-colors group-hover:text-store-primary">{item.name}</span>
                  <ArrowRight size={16} className="shrink-0 text-store-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-store-primary" />
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="mt-9 sm:mt-12" aria-labelledby="products-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-store-border pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-store-primary">The collection</p>
              <h2 id="products-heading" className="mt-1 text-xl font-semibold tracking-tight text-store-foreground sm:text-2xl">Shop {category.name}</h2>
            </div>
            <p className="text-xs font-medium text-store-muted">Showing {products.length} of {total} products</p>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-8 lg:grid-cols-4">
              {products.map((product) => {
                const image = product.images?.[0];
                const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
                const discount = hasDiscount ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;

                return (
                  <article key={product._id.toString()} className="group min-w-0">
                    <Link href={`/products/${product.slug}`}
                      className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary focus-visible:ring-offset-2">
                      <div className="relative aspect-square overflow-hidden rounded-md border border-store-border bg-store-surface-muted">
                        {image?.url ? (
                          <Image src={image.url} alt={image.alt || product.name} fill unoptimized
                            sizes="(max-width: 639px) 46vw, (max-width: 1023px) 30vw, 23vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                        ) : (
                          <div className="flex h-full flex-col items-center justify-center gap-2 text-store-muted">
                            <PackageSearch size={28} strokeWidth={1.4} />
                            <span className="text-[10px] font-medium">Image coming soon</span>
                          </div>
                        )}
                        {hasDiscount && <span className="absolute left-2 top-2 rounded-md bg-store-primary px-2 py-1 text-[10px] font-bold text-white">-{discount}%</span>}
                      </div>
                      <div className="pt-3">
                        <h3 className="line-clamp-2 min-h-10 text-sm font-medium leading-5 text-store-foreground transition-colors group-hover:text-store-primary">{product.name}</h3>
                        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                          <span className="text-sm font-bold text-store-primary">{formatPrice(product.price)}</span>
                          {hasDiscount && <span className="text-xs text-store-muted line-through">{formatPrice(product.compareAtPrice)}</span>}
                        </div>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-md border border-dashed border-store-border bg-store-surface px-5 py-12 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-md bg-store-surface-muted text-store-primary"><PackageSearch size={26} strokeWidth={1.5} /></span>
              <h3 className="mt-4 text-base font-semibold text-store-foreground">Products coming soon</h3>
              <p className="mt-1 max-w-sm text-sm leading-6 text-store-muted">We are preparing this collection. Please explore our other Hajj and Umrah essentials in the meantime.</p>
              <Link href="/shop" className="mt-5 inline-flex items-center gap-2 rounded-md bg-store-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary focus-visible:ring-offset-2">
                Explore all products <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
