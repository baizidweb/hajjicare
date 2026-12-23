"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";

const ITEMS_PER_PAGE = 7;
const FILTER_KEYS = ["category", "brand", "maxPrice"];

function FilterSection({ title, open, onToggle, children }) {
  return (
    <section className="border-t border-store-border-muted pt-4 first:border-t-0 first:pt-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <span className="text-sm font-semibold text-store-foreground">
          {title}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-store-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open ? <div className="mt-3 space-y-2">{children}</div> : null}
    </section>
  );
}

function FilterOptions({
  items,
  selectedItems,
  filterKey,
  visibleCount,
  onChange,
  onShowMore,
  onShowLess,
}) {
  const visibleItems = items.slice(0, visibleCount);
  const hasMore = visibleCount < items.length;
  const canShowLess = visibleCount > ITEMS_PER_PAGE;

  return (
    <>
      {visibleItems.map((item) => (
        <label
          key={item.slug}
          className="flex cursor-pointer items-center gap-2.5 text-xs text-store-text-secondary transition-colors hover:text-store-primary"
        >
          <input
            type="checkbox"
            checked={selectedItems.includes(item.slug)}
            onChange={(event) =>
              onChange(filterKey, item.slug, event.target.checked)
            }
            className="size-3.5 shrink-0 cursor-pointer accent-store-primary"
          />
          <span className="min-w-0 flex-1">{item.name}</span>
        </label>
      ))}

      {hasMore ? (
        <button
          type="button"
          onClick={onShowMore}
          className="pt-1 text-xs font-semibold text-store-primary transition-colors hover:text-brand-deep-green"
        >
          See more {filterKey === "category" ? "categories" : "brands"}
        </button>
      ) : null}

      {!hasMore && canShowLess ? (
        <button
          type="button"
          onClick={onShowLess}
          className="pt-1 text-xs font-semibold text-store-primary transition-colors hover:text-brand-deep-green"
        >
          See less
        </button>
      ) : null}
    </>
  );
}

export default function SidebarFilter({
  categories = [],
  brands = [],
  maxPrice = 50000,
  mobileOpen = false,
  onClose,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedCategories = searchParams.getAll("category");
  const selectedBrands = searchParams.getAll("brand");
  const selectedPrice = searchParams.get("maxPrice");

  const [price, setPrice] = useState(
    selectedPrice === null ? maxPrice : Number(selectedPrice),
  );
  const [expandedSections, setExpandedSections] = useState({
    categories: true,
    brands: true,
    price: true,
  });
  const [visibleCounts, setVisibleCounts] = useState({
    categories: ITEMS_PER_PAGE,
    brands: ITEMS_PER_PAGE,
  });

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedBrands.length > 0 ||
    (selectedPrice !== null && Number(selectedPrice) < maxPrice);

  useEffect(() => {
    setPrice(selectedPrice === null ? maxPrice : Number(selectedPrice));
  }, [selectedPrice, maxPrice]);

  function navigateWithParams(params) {
    params.delete("page");
    router.push(pathname + (params.size ? `?${params.toString()}` : ""), {
      scroll: false,
    });
  }

  function toggleSection(section) {
    setExpandedSections((current) => ({
      ...current,
      [section]: !current[section],
    }));
  }

  function showMore(section) {
    const totalItems =
      section === "categories" ? categories.length : brands.length;

    setVisibleCounts((current) => ({
      ...current,
      [section]: Math.min(current[section] + ITEMS_PER_PAGE, totalItems),
    }));
  }

  function showLess(section) {
    setVisibleCounts((current) => ({
      ...current,
      [section]: ITEMS_PER_PAGE,
    }));
  }

  function updateFilter(key, value, checked) {
    const params = new URLSearchParams(searchParams.toString());
    const selectedValues = params.getAll(key).filter((item) => item !== value);

    params.delete(key);
    [...selectedValues, ...(checked ? [value] : [])].forEach((item) => {
      params.append(key, item);
    });

    navigateWithParams(params);
  }

  function applyPrice() {
    const params = new URLSearchParams(searchParams.toString());

    if (price >= maxPrice) {
      params.delete("maxPrice");
    } else {
      params.set("maxPrice", String(price));
    }

    navigateWithParams(params);
    onClose?.();
  }

  function clearFilters() {
    const params = new URLSearchParams(searchParams.toString());

    FILTER_KEYS.forEach((key) => params.delete(key));
    params.delete("page");
    setPrice(maxPrice);
    navigateWithParams(params);
  }

  const filterContent = (
    <div className="space-y-4">
      <FilterSection
        title="Categories"
        open={expandedSections.categories}
        onToggle={() => toggleSection("categories")}
      >
        <FilterOptions
          items={categories}
          selectedItems={selectedCategories}
          filterKey="category"
          visibleCount={visibleCounts.categories}
          onChange={updateFilter}
          onShowMore={() => showMore("categories")}
          onShowLess={() => showLess("categories")}
        />
      </FilterSection>

      <FilterSection
        title="Brands"
        open={expandedSections.brands}
        onToggle={() => toggleSection("brands")}
      >
        <FilterOptions
          items={brands}
          selectedItems={selectedBrands}
          filterKey="brand"
          visibleCount={visibleCounts.brands}
          onChange={updateFilter}
          onShowMore={() => showMore("brands")}
          onShowLess={() => showLess("brands")}
        />
      </FilterSection>

      <FilterSection
        title="Price range"
        open={expandedSections.price}
        onToggle={() => toggleSection("price")}
      >
        <div className="flex items-center justify-end">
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
        <button
          type="button"
          onClick={applyPrice}
          className="h-8 rounded-md border border-store-primary px-3 text-xs font-semibold text-store-primary transition-colors hover:bg-store-primary hover:text-white"
        >
          Apply price
        </button>
      </FilterSection>
    </div>
  );

  const header = (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <SlidersHorizontal size={16} className="text-store-primary" />
        <h2 className="text-sm font-semibold text-store-foreground">Filters</h2>
      </div>
      {hasActiveFilters ? (
        <button
          type="button"
          onClick={clearFilters}
          className="text-xs font-semibold text-store-primary transition-colors hover:text-brand-deep-green"
        >
          Clear all
        </button>
      ) : null}
    </div>
  );

  return (
    <>
      <aside className="sticky top-24 hidden h-fit self-start rounded-md border border-store-border bg-white p-4 lg:block">
        {header}
        {filterContent}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[90] lg:hidden">
          <button
            type="button"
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
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={16} className="text-store-primary" />
                <h2 className="text-sm font-semibold text-store-foreground">
                  Filters
                </h2>
              </div>
              <div className="flex items-center gap-3">
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs font-semibold text-store-primary transition-colors hover:text-brand-deep-green"
                  >
                    Clear all
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close filters"
                  className="inline-flex size-8 items-center justify-center rounded-md transition-colors hover:bg-store-surface-muted"
                >
                  <X size={17} />
                </button>
              </div>
            </div>
            {filterContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
