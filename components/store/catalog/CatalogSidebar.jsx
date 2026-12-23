"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { X } from "lucide-react";

export default function CatalogSidebar({
  categories = [],
  brands = [],
  maxPrice = 50000,
  mobileOpen = false,
  onClose,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [price, setPrice] = useState(
    Number(searchParams.get("maxPrice")) || maxPrice,
  );
  const selectedCategories = searchParams.getAll("category");
  const selectedBrands = searchParams.getAll("brand");

  function apply(key, value, checked) {
    const params = new URLSearchParams(searchParams.toString());
    const values = params.getAll(key).filter((item) => item !== value);
    params.delete(key);
    [...values, ...(checked ? [value] : [])].forEach((item) =>
      params.append(key, item),
    );
    params.delete("page");
    router.push(pathname + (params.size ? "?" + params.toString() : ""), {
      scroll: false,
    });
  }

  function updateAvailability(value) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("availability", value);
    else params.delete("availability");
    params.delete("page");
    router.push(pathname + (params.size ? "?" + params.toString() : ""), {
      scroll: false,
    });
    onClose?.();
  }

  function updatePrice() {
    const params = new URLSearchParams(searchParams.toString());
    if (price >= maxPrice) params.delete("maxPrice");
    else params.set("maxPrice", String(price));
    params.delete("page");
    router.push(pathname + (params.size ? "?" + params.toString() : ""), {
      scroll: false,
    });
    onClose?.();
  }

  const content = (
    <div className="space-y-6">
      <section>
        <h3 className="mb-3 text-sm font-semibold text-store-foreground">
          Categories
        </h3>
        <div className="max-h-64 space-y-2 overflow-y-auto">
          {categories.map((category) => (
            <label
              key={category.slug}
              className="flex cursor-pointer items-center gap-2 text-xs text-store-text-secondary"
            >
              <input
                type="checkbox"
                checked={selectedCategories.includes(category.slug)}
                onChange={(event) =>
                  apply("category", category.slug, event.target.checked)
                }
                className="size-3.5 accent-store-primary"
              />
              {category.name}
            </label>
          ))}
        </div>
      </section>
      <section className="border-t border-store-border-muted pt-5">
        <h3 className="mb-3 text-sm font-semibold text-store-foreground">
          Brands
        </h3>
        <div className="max-h-52 space-y-2 overflow-y-auto">
          {brands.map((brand) => (
            <label
              key={brand.slug}
              className="flex cursor-pointer items-center gap-2 text-xs text-store-text-secondary"
            >
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand.slug)}
                onChange={(event) =>
                  apply("brand", brand.slug, event.target.checked)
                }
                className="size-3.5 accent-store-primary"
              />
              {brand.name}
            </label>
          ))}
        </div>
      </section>
      <section className="border-t border-store-border-muted pt-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-store-foreground">
            Maximum price
          </h3>
          <span className="text-xs font-semibold tabular-nums text-store-primary">
            ৳{price.toLocaleString("en-BD")}
          </span>
        </div>
        <input
          aria-label="Maximum price"
          type="range"
          min="0"
          max={maxPrice}
          step="100"
          value={price}
          onChange={(event) => setPrice(Number(event.target.value))}
          className="w-full cursor-pointer accent-store-primary"
        />
        <div className="mt-1 flex justify-between text-[10px] text-store-muted">
          <span>৳0</span>
          <span>৳{maxPrice.toLocaleString("en-BD")}+</span>
        </div>
        <button
          type="button"
          onClick={updatePrice}
          className="mt-3 h-8 rounded-md border border-store-primary px-3 text-xs font-semibold text-store-primary hover:bg-store-primary hover:text-white"
        >
          Apply price
        </button>
      </section>
      <section className="border-t border-store-border-muted pt-5">
        <h3 className="mb-3 text-sm font-semibold text-store-foreground">
          Availability
        </h3>
        <select
          aria-label="Filter by availability"
          value={searchParams.get("availability") || ""}
          onChange={(event) => updateAvailability(event.target.value)}
          className="h-9 w-full cursor-pointer rounded-md border border-store-border bg-white px-2.5 text-xs text-store-text-secondary outline-none focus:border-store-primary"
        >
          <option value="">All products</option>
          <option value="in-stock">In stock</option>
          <option value="out-of-stock">Out of stock</option>
        </select>
      </section>
      <button
        type="button"
        onClick={() => router.push(pathname, { scroll: false })}
        className="text-xs font-semibold text-store-primary hover:underline"
      >
        Clear all filters
      </button>
    </div>
  );

  return (
    <>
      <aside className="hidden rounded-md border border-store-border bg-white p-4 lg:block">
        {content}
      </aside>
      {mobileOpen ? (
        <div className="fixed inset-0 z-[90] lg:hidden">
          <button
            aria-label="Close filters"
            onClick={onClose}
            className="absolute inset-0 bg-black/40"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Product filters"
            className="absolute inset-y-0 left-0 w-[min(88vw,340px)] overflow-y-auto bg-white p-5"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-base font-semibold">Filters</h2>
              <button
                onClick={onClose}
                aria-label="Close filters"
                className="inline-flex size-8 items-center justify-center rounded-md hover:bg-store-surface-muted"
              >
                <X size={17} />
              </button>
            </div>
            {content}
          </aside>
        </div>
      ) : null}
    </>
  );
}
