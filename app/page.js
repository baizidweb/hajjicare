
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Headphones,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { getHomepageCategories } from "@/services/categoryService";
import { getHeaderNavigationItems } from "@/services/navigationService";
import {
  getBestSellerProducts,
  getFeaturedProducts,
  getNewArrivalProducts,
} from "@/services/productService";

import StorefrontHeader from "@/components/storefront/StorefrontHeader";
import StorefrontFooter from "@/components/storefront/StorefrontFooter";
import StoreContainer from "@/components/storefront/StoreContainer";
import SectionHeading from "@/components/storefront/SectionHeading";
import CategoryCard from "@/components/storefront/CategoryCard";
import ProductCard from "@/components/storefront/ProductCard";

export const revalidate = 60;

function ProductGrid({ products, emptyMessage }) {
  if (!products.length) {
    return (
      <p className="rounded-lg border border-dashed border-neutral-300 px-5 py-12 text-center text-sm text-neutral-500">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product._id.toString()} product={product} />
      ))}
    </div>
  );
}

export default async function HomePage() {
  const [
    categories,
    navigationItems,
    featuredProducts,
    bestSellers,
    newArrivals,
  ] = await Promise.all([
    getHomepageCategories(6),
    getHeaderNavigationItems(),
    getFeaturedProducts(8),
    getBestSellerProducts(4),
    getNewArrivalProducts(4),
  ]);

  // Convert Mongoose ObjectId documents into plain serializable objects
  // before passing navigation data to the Client Component.
  const safeNavigationItems = navigationItems.map((item) => ({
    _id: item._id.toString(),
    label: item.label,
    href: item.href,
    sortOrder: item.sortOrder,
    openInNewTab: item.openInNewTab,
  }));

  return (
    <>
      <StorefrontHeader navigationItems={safeNavigationItems} />

      <main>
        {/* Hero Section */}
        <section className="relative isolate overflow-hidden bg-[#092f27]">
          <div className="absolute inset-0 -z-10 opacity-35">
            <Image
              src="https://images.unsplash.com/photo-1564769625905-50e93615e769?w=2000&auto=format&fit=crop&q=85"
              alt=""
              fill
              priority
              unoptimized
              className="object-cover"
            />
          </div>

          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#062b23] via-[#062b23]/90 to-[#062b23]/35" />

          <StoreContainer className="grid min-h-[500px] items-center gap-8 py-14 sm:py-16 lg:min-h-[540px] lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
            <div className="max-w-2xl text-white">
              <p className="mb-5 inline-flex rounded-full border border-[#d5b77b]/50 bg-white/5 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e5cf9f]">
                Your journey, thoughtfully prepared
              </p>

              <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
                Prepare for a journey of a lifetime.
              </h1>

              <p className="mt-6 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
                Discover carefully selected Hajj and Umrah essentials, made
                to support your comfort, preparation and peace of mind.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-lg bg-[var(--store-accent)] px-5 py-3.5 text-sm font-semibold text-[#173c31] transition-colors hover:bg-[#e4c995]"
                >
                  Explore collection
                  <ArrowRight size={17} />
                </Link>

                <Link
                  href="/collections/ihram-package"
                  className="rounded-lg border border-white/40 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Shop Ihram packages
                </Link>
              </div>

              <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-xs text-white/70">
                <span className="flex items-center gap-2">
                  <BadgeCheck size={16} className="text-[#d5b77b]" />
                  Thoughtfully selected
                </span>

                <span className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-[#d5b77b]" />
                  Secure shopping
                </span>
              </div>
            </div>

            <div className="relative mx-auto hidden aspect-[4/4.2] w-full max-w-[440px] overflow-hidden rounded-lg border border-white/15 shadow-2xl lg:block">
              <Image
                src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=1000&auto=format&fit=crop&q=85"
                alt="Pilgrimage travel essentials"
                fill
                priority
                unoptimized
                className="object-cover"
              />

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-6 pt-20 text-white">
                <p className="text-xs uppercase tracking-[0.18em] text-[#e5cf9f]">
                  Hajj & Umrah essentials
                </p>
                <p className="mt-2 text-xl font-medium">
                  Everything you need, in one place.
                </p>
              </div>
            </div>
          </StoreContainer>
        </section>

        {/* Categories Section */}
        <section className="py-14 sm:py-16 lg:py-20">
          <StoreContainer>
            <SectionHeading
              eyebrow="Explore our range"
              title="Shop by category"
              description="Find the essentials for every step of your pilgrimage."
              href="/collections"
            />

            {categories.length ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {categories.map((category) => (
                  <CategoryCard
                    key={category._id.toString()}
                    category={category}
                  />
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-neutral-300 px-5 py-12 text-center text-sm text-neutral-500">
                No active homepage categories found. Check your categories
                collection in MongoDB Compass.
              </p>
            )}
          </StoreContainer>
        </section>

        {/* Featured Products */}
        <section className="bg-white py-14 sm:py-16 lg:py-20">
          <StoreContainer>
            <SectionHeading
              eyebrow="Handpicked for you"
              title="Featured essentials"
              description="A considered selection of practical favourites for your journey."
              href="/products"
            />

            <ProductGrid
              products={featuredProducts}
              emptyMessage="No featured products found. Set isFeatured: true and status: active in MongoDB Compass."
            />
          </StoreContainer>
        </section>

        {/* Promotional Section */}
        <section className="py-14 sm:py-16 lg:py-20">
          <StoreContainer className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
            <div className="relative min-h-[300px] overflow-hidden rounded-lg bg-[#e9e5d9] sm:min-h-[390px]">
              <Image
                src="https://images.unsplash.com/photo-1519817650390-64a93db51149?w=1100&auto=format&fit=crop&q=85"
                alt="Prayer and reflection"
                fill
                unoptimized
                className="object-cover"
              />
            </div>

            <div className="py-2 lg:pl-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#9a7840]">
                Made for your journey
              </p>

              <h2 className="max-w-xl text-3xl font-semibold leading-tight tracking-tight text-neutral-900 sm:text-4xl">
                Small details can make a meaningful difference.
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-neutral-600">
                From comfortable travel essentials to everyday items for
                prayer, explore useful products selected with the pilgrim
                in mind.
              </p>

              <Link
                href="/products"
                className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[var(--store-primary)] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:opacity-90"
              >
                Discover essentials
                <ArrowRight size={17} />
              </Link>
            </div>
          </StoreContainer>
        </section>

        {/* Best Sellers */}
        <section className="bg-white py-14 sm:py-16 lg:py-20">
          <StoreContainer>
            <SectionHeading
              eyebrow="Customer favourites"
              title="Best sellers"
              description="Popular picks for preparing your pilgrimage."
              href="/products"
            />

            <ProductGrid
              products={bestSellers}
              emptyMessage="No best sellers found. Set isBestSeller: true for active products."
            />
          </StoreContainer>
        </section>

        {/* New Arrivals */}
        <section className="py-14 sm:py-16 lg:py-20">
          <StoreContainer>
            <SectionHeading
              eyebrow="Just added"
              title="New arrivals"
              description="Discover the latest additions to the HajjiCare collection."
              href="/products"
            />

            <ProductGrid
              products={newArrivals}
              emptyMessage="No new arrivals found. Set isNewArrival: true for active products."
            />
          </StoreContainer>
        </section>

        {/* Store Benefits */}
        <section className="border-y border-black/5 bg-[#f2efe6]">
          <StoreContainer className="grid gap-8 py-10 sm:grid-cols-3">
            <div className="flex items-center gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-white text-[var(--store-primary)]">
                <Truck size={21} />
              </span>
              <div>
                <h3 className="text-sm font-semibold">
                  Delivery across Bangladesh
                </h3>
                <p className="mt-1 text-xs text-neutral-500">
                  Convenient delivery options
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-white text-[var(--store-primary)]">
                <ShieldCheck size={21} />
              </span>
              <div>
                <h3 className="text-sm font-semibold">Secure shopping</h3>
                <p className="mt-1 text-xs text-neutral-500">
                  A safer checkout experience
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-white text-[var(--store-primary)]">
                <Headphones size={21} />
              </span>
              <div>
                <h3 className="text-sm font-semibold">Here to help</h3>
                <p className="mt-1 text-xs text-neutral-500">
                  Support for your questions
                </p>
              </div>
            </div>
          </StoreContainer>
        </section>
      </main>

      <StorefrontFooter categories={categories} />
    </>
  );
}
