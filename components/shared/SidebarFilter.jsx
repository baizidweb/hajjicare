"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";

const ITEMS_PER_PAGE = 7;
const FILTER_KEYS = ["category", "brand", "minPrice", "maxPrice"];
const PRICE_STEP = 100;

function formatPrice(value) {
  return `৳${value.toLocaleString("en-BD")}`;
}

const RANGE_THUMB_CLASS =
  "pointer-events-none absolute left-[7px] h-9 w-[calc(100%-14px)] cursor-pointer appearance-none accent-transparent bg-transparent focus-visible:outline-none [&::-moz-range-track]:h-1.5 [&::-moz-range-track]:border-0 [&::-moz-range-track]:bg-transparent [&::-moz-range-progress]:bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-[14px] [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-store-primary [&::-moz-range-thumb]:shadow-[0_0_0_1px_#0B5B3B] [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:mt-[-4px] [&::-webkit-slider-thumb]:size-[14px] [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-store-primary [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_#0B5B3B]";

function FilterSection({ title, open, onToggle, children }) {
  return (
    <section className="border-t border-store-border-muted pt-4 first:border-t-0 first:pt-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
      >
        <span className="text-sm font-semibold text-store-foreground">
          {title}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-store-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        aria-hidden={!open}
        className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-in-out motion-reduce:transition-none ${open ? "mt-3 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"}`}
      >
        <div
          className={`min-h-0 overflow-hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`}
        >
          <div className="space-y-2">{children}</div>
        </div>
      </div>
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
          className="cursor-pointer pt-1 text-xs font-semibold text-store-primary transition-colors hover:text-brand-deep-green"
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
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedCategories = searchParams.getAll("category");
  const selectedBrands = searchParams.getAll("brand");
  const selectedMinPrice = searchParams.get("minPrice");
  const selectedMaxPrice = searchParams.get("maxPrice");
  const mobileOpen = searchParams.get("filters") === "1";

  function closeMobileFilters() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("filters");
    router.replace(pathname + (params.size ? `?${params.toString()}` : ""), {
      scroll: false,
    });
  }

  const [minPrice, setMinPrice] = useState(
    selectedMinPrice === null ? 0 : Number(selectedMinPrice),
  );
  const [currentMaxPrice, setCurrentMaxPrice] = useState(
    selectedMaxPrice === null ? maxPrice : Number(selectedMaxPrice),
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
  const skipPriceSyncRef = useRef(false);

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedBrands.length > 0 ||
    (selectedMinPrice !== null && Number(selectedMinPrice) > 0) ||
    (selectedMaxPrice !== null && Number(selectedMaxPrice) < maxPrice);

  useEffect(() => {
    const nextMin = selectedMinPrice === null ? 0 : Number(selectedMinPrice);
    const nextMax =
      selectedMaxPrice === null ? maxPrice : Number(selectedMaxPrice);

    setMinPrice(
      Number.isFinite(nextMin)
        ? Math.max(0, Math.min(nextMin, maxPrice - PRICE_STEP))
        : 0,
    );
    setCurrentMaxPrice(
      Number.isFinite(nextMax)
        ? Math.max(PRICE_STEP, Math.min(nextMax, maxPrice))
        : maxPrice,
    );
  }, [selectedMinPrice, selectedMaxPrice, maxPrice]);

  useEffect(() => {
    if (skipPriceSyncRef.current) {
      skipPriceSyncRef.current = false;
      return;
    }

    const params = new URLSearchParams(searchParams.toString());
    const nextMin = minPrice > 0 ? String(minPrice) : null;
    const nextMax = currentMaxPrice < maxPrice ? String(currentMaxPrice) : null;

    if (
      params.get("minPrice") === nextMin &&
      params.get("maxPrice") === nextMax
    ) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      if (nextMin === null) params.delete("minPrice");
      else params.set("minPrice", nextMin);

      if (nextMax === null) params.delete("maxPrice");
      else params.set("maxPrice", nextMax);

      params.delete("page");
      router.replace(pathname + (params.size ? `?${params.toString()}` : ""), {
        scroll: false,
      });
    }, 220);

    return () => window.clearTimeout(timeoutId);
  }, [minPrice, currentMaxPrice, maxPrice, pathname, router, searchParams]);

  function navigateWithParams(params) {
    params.delete("page");
    router.replace(pathname + (params.size ? `?${params.toString()}` : ""), {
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

  function updateMinPrice(value) {
    const safeMin = Math.max(0, Math.min(value, currentMaxPrice - PRICE_STEP));
    setMinPrice(safeMin);
  }

  function updateMaxPrice(value) {
    const safeMax = Math.max(minPrice + PRICE_STEP, Math.min(value, maxPrice));
    setCurrentMaxPrice(safeMax);
  }

  function clearFilters() {
    const params = new URLSearchParams(searchParams.toString());

    FILTER_KEYS.forEach((key) => params.delete(key));
    params.delete("page");
    if (minPrice !== 0 || currentMaxPrice !== maxPrice) {
      skipPriceSyncRef.current = true;
    }
    setMinPrice(0);
    setCurrentMaxPrice(maxPrice);
    navigateWithParams(params);
  }

  const minPercent = (minPrice / maxPrice) * 100;
  const maxPercent = (currentMaxPrice / maxPrice) * 100;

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
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold tabular-nums text-store-foreground">
            {formatPrice(minPrice)}
          </span>
          <span className="text-sm font-semibold tabular-nums text-store-foreground">
            {formatPrice(currentMaxPrice)}
          </span>
        </div>
        <div className="relative mt-1 flex h-9 items-center px-2">
          <div className="absolute left-2 right-2 h-1.5 rounded-full bg-store-border-muted" />
          <div
            className="absolute h-1.5 rounded-full bg-store-primary"
            style={{
              left: `calc(7px + (100% - 14px) * ${minPercent / 100})`,
              right: `calc(7px + (100% - 14px) * ${1 - maxPercent / 100})`,
            }}
          />
          <input
            aria-label="Minimum price"
            aria-valuetext={formatPrice(minPrice)}
            type="range"
            min="0"
            max={maxPrice}
            step={PRICE_STEP}
            value={minPrice}
            onChange={(event) => updateMinPrice(Number(event.target.value))}
            className={`${RANGE_THUMB_CLASS} z-10 focus-visible:z-30`}
          />
          <input
            aria-label="Maximum price"
            aria-valuetext={formatPrice(currentMaxPrice)}
            type="range"
            min="0"
            max={maxPrice}
            step={PRICE_STEP}
            value={currentMaxPrice}
            onChange={(event) => updateMaxPrice(Number(event.target.value))}
            className={`${RANGE_THUMB_CLASS} z-20 focus-visible:z-30`}
          />
        </div>
      </FilterSection>
    </div>
  );

  const header = (
    <div className="mb-4 flex items-center justify-between gap-3 border-b border-store-border-muted pb-4">
      <div className="flex items-center gap-2">
        <SlidersHorizontal size={16} className="text-store-primary" />
        <h2 className="text-sm font-semibold text-store-foreground">Filters</h2>
      </div>
      {hasActiveFilters ? (
        <button
          type="button"
          onClick={clearFilters}
          className="cursor-pointer text-xs font-semibold text-store-primary transition-colors hover:text-brand-deep-green hover:underline focus-visible:outline-none focus-visible:underline"
        >
          Clear all filter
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
            onClick={closeMobileFilters}
            className="absolute inset-0 cursor-pointer bg-black/40"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Product filters"
            className="absolute inset-y-0 left-0 w-[min(88vw,340px)] overflow-y-auto bg-white p-5"
          >
            <div className="mb-5 flex items-center justify-between gap-3 border-b border-store-border-muted pb-4">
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
                    className="cursor-pointer text-xs font-semibold text-store-primary transition-colors hover:text-brand-deep-green hover:underline focus-visible:outline-none focus-visible:underline"
                  >
                    Clear all filter
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={closeMobileFilters}
                  aria-label="Close filters"
                  className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-store-surface-muted"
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
