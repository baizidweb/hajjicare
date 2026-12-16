"use client";

import { useState } from "react";
import Link from "next/link";
import { Filter, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/storefront/ProductCard";

function FilterFields({ categories, filters, fixedCategory }) {
  return (
    <>
      {!fixedCategory ? (
        <label className="block text-sm font-medium text-neutral-700">
          Category
          <select name="category" defaultValue={filters.category} className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-800 focus:border-[var(--store-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--store-primary)]/15">
            <option value="">All categories</option>
            {categories.map((category) => <option key={category._id.toString()} value={category._id.toString()}>{category.name}</option>)}
          </select>
        </label>
      ) : <input type="hidden" name="category" value={fixedCategory} />}
      <div>
        <p className="text-sm font-medium text-neutral-700">Price range</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <label className="min-w-0"><span className="sr-only">Minimum price</span><input type="number" min="0" name="minPrice" defaultValue={filters.minPrice} placeholder="Min ৳" className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-[var(--store-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--store-primary)]/15" /></label>
          <label className="min-w-0"><span className="sr-only">Maximum price</span><input type="number" min="0" name="maxPrice" defaultValue={filters.maxPrice} placeholder="Max ৳" className="w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-[var(--store-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--store-primary)]/15" /></label>
        </div>
      </div>
      <div className="space-y-3 border-t border-neutral-100 pt-4">
        <label className="flex cursor-pointer items-center gap-3 text-sm text-neutral-700"><input type="checkbox" name="inStock" value="1" defaultChecked={filters.inStock} className="size-4 accent-[var(--store-primary)]" /> In stock only</label>
        <label className="flex cursor-pointer items-center gap-3 text-sm text-neutral-700"><input type="checkbox" name="featured" value="1" defaultChecked={filters.featured} className="size-4 accent-[var(--store-primary)]" /> Featured products</label>
      </div>
    </>
  );
}

function FilterForm({ action, categories, filters, fixedCategory, onApply }) {
  return (
    <form action={action} method="GET" onSubmit={onApply} className="space-y-5">
      {filters.search ? <input type="hidden" name="q" value={filters.search} /> : null}
      <FilterFields categories={categories} filters={filters} fixedCategory={fixedCategory} />
      <div className="flex gap-2 pt-1">
        <button type="submit" className="flex-1 rounded-lg bg-[var(--store-primary)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:opacity-90">Apply filters</button>
        <Link href={fixedCategory ? action : "/shop"} className="inline-flex items-center justify-center rounded-lg border border-neutral-200 px-3 py-2.5 text-sm font-medium text-neutral-600 transition-colors hover:border-neutral-400">Reset</Link>
      </div>
    </form>
  );
}

export default function ProductListing({
  action = "/shop",
  title = "Shop all products",
  description = "Explore essentials selected to support every step of your Hajj and Umrah journey.",
  items = [],
  total = 0,
  page = 1,
  pages = 0,
  categories = [],
  filters = {},
  fixedCategory = "",
}) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const sortOptions = [
    { value: "newest", label: "Newest arrivals" },
    { value: "popular", label: "Most popular" },
    { value: "price_low", label: "Price: low to high" },
    { value: "price_high", label: "Price: high to low" },
    { value: "name", label: "Name: A to Z" },
  ];

  function pageHref(nextPage) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "" && value !== false && key !== "page") params.set(key === "search" ? "q" : key, value === true ? "1" : String(value));
    });
    params.set("page", String(nextPage));
    return `${action}?${params.toString()}`;
  }

  return (
    <section className="store-container min-h-[60vh] py-8 sm:py-10">
      <div className="mb-7 border-b border-neutral-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--store-primary)]">HajjiCare collection</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-500">{description}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div className="flex items-center gap-3">
          <p className="text-sm text-neutral-600"><span className="font-semibold text-neutral-900">{total}</span> products</p>
          <button type="button" onClick={() => setMobileFiltersOpen(true)} className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:border-[var(--store-primary)] lg:hidden"><Filter size={16} /> Filters</button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <form action={action} method="GET" className="flex min-w-0 items-center gap-2">
            {Object.entries(filters).filter(([key, value]) => key !== "search" && key !== "page" && value !== "" && value !== false).map(([key, value]) => <input key={key} type="hidden" name={key} value={value === true ? "1" : value} />)}
            {fixedCategory ? <input type="hidden" name="category" value={fixedCategory} /> : null}
            <input type="search" name="q" defaultValue={filters.search} placeholder="Search products" aria-label="Search products" className="w-36 min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-[var(--store-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--store-primary)]/15 sm:w-48" />
            <button type="submit" className="rounded-lg border border-neutral-200 px-3 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:border-[var(--store-primary)]">Search</button>
          </form>
          <form action={action} method="GET" className="flex items-center gap-2">
          {Object.entries(filters).filter(([key, value]) => key !== "sort" && key !== "page" && value !== "" && value !== false).map(([key, value]) => <input key={key} type="hidden" name={key === "search" ? "q" : key} value={value === true ? "1" : value} />)}
          <label htmlFor="listing-sort" className="hidden text-sm text-neutral-500 sm:inline">Sort by</label>
          <select id="listing-sort" name="sort" defaultValue={filters.sort || "newest"} className="rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-800 focus:border-[var(--store-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--store-primary)]/15">
            {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <button type="submit" className="rounded-lg border border-neutral-200 px-3 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:border-[var(--store-primary)]">Sort</button>
          </form>
        </div>
      </div>

      <div className="grid gap-7 pt-6 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden self-start rounded-lg border border-neutral-200 p-5 lg:block">
          <div className="mb-5 flex items-center justify-between"><h2 className="font-semibold text-neutral-900">Filters</h2><SlidersHorizontal size={17} className="text-neutral-500" /></div>
          <FilterForm action={action} categories={categories} filters={filters} fixedCategory={fixedCategory} />
        </aside>

        <div className="min-w-0">
          {items.length ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((product) => <ProductCard key={product._id.toString()} product={product} />)}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-neutral-300 px-5 py-16 text-center">
              <h2 className="font-semibold text-neutral-900">No products found</h2>
              <p className="mt-2 text-sm text-neutral-500">Try changing or clearing your filters.</p>
              <Link href={fixedCategory ? action : "/shop"} className="mt-5 inline-flex rounded-lg bg-[var(--store-primary)] px-4 py-2.5 text-sm font-semibold text-white">Clear filters</Link>
            </div>
          )}

          {pages > 1 ? (
            <nav aria-label="Product pagination" className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-5">
              <p className="text-sm text-neutral-500">Page {page} of {pages}</p>
              <div className="flex gap-2">
                {page > 1 ? <Link href={pageHref(page - 1)} className="rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 hover:border-[var(--store-primary)]">Previous</Link> : null}
                {page < pages ? <Link href={pageHref(page + 1)} className="rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 hover:border-[var(--store-primary)]">Next</Link> : null}
              </div>
            </nav>
          ) : null}
        </div>
      </div>

      {mobileFiltersOpen ? (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button type="button" aria-label="Close filters" onClick={() => setMobileFiltersOpen(false)} className="absolute inset-0 cursor-default bg-black/45" />
          <aside role="dialog" aria-modal="true" aria-label="Product filters" className="absolute inset-y-0 right-0 flex w-[min(90vw,380px)] flex-col bg-white">
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4"><h2 className="font-semibold">Filter products</h2><button type="button" aria-label="Close filters" onClick={() => setMobileFiltersOpen(false)} className="grid size-9 place-items-center rounded-lg text-neutral-600 hover:bg-neutral-100"><X size={20} /></button></div>
            <div className="min-h-0 flex-1 overflow-y-auto p-5"><FilterForm action={action} categories={categories} filters={filters} fixedCategory={fixedCategory} onApply={() => setMobileFiltersOpen(false)} /></div>
          </aside>
        </div>
      ) : null}
    </section>
  );
}
