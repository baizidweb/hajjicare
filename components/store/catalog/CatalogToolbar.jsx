"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Grid2X2, List, SlidersHorizontal } from "lucide-react";

export default function CatalogToolbar({
  total = 0,
  view = "grid",
  onViewChange,
  onFilterClick,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateParam(key, value) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    router.push(pathname + (params.size ? "?" + params.toString() : ""), {
      scroll: false,
    });
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-store-border p-3 rounded-lg">
      <p className="text-xs text-store-muted">
        <span className="font-semibold text-store-foreground">
          {total.toLocaleString()}
        </span>{" "}
        products
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onFilterClick}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-store-border bg-white px-3 text-xs font-semibold text-store-text-secondary lg:hidden"
        >
          <SlidersHorizontal size={14} /> Filters
        </button>
        <label className="sr-only" htmlFor="catalog-sort">
          Sort products
        </label>
        <select
          id="catalog-sort"
          value={searchParams.get("sort") || "featured"}
          onChange={(event) =>
            updateParam(
              "sort",
              event.target.value === "featured" ? "" : event.target.value,
            )
          }
          className="h-9 cursor-pointer rounded-md border border-store-border bg-white px-3 text-xs font-medium text-store-text-secondary outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/15"
        >
          <option value="featured">Featured</option>
          <option value="newest">Newest</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="name">Name</option>
        </select>
        <div className="hidden items-center rounded-md border border-store-border bg-white p-0.5 sm:flex">
          <button
            type="button"
            aria-label="Grid view"
            aria-pressed={view === "grid"}
            onClick={() => onViewChange("grid")}
            className={
              "inline-flex size-8 items-center justify-center rounded-sm " +
              (view === "grid"
                ? "bg-store-primary text-white"
                : "text-store-muted hover:text-store-primary")
            }
          >
            <Grid2X2 size={15} />
          </button>
          <button
            type="button"
            aria-label="List view"
            aria-pressed={view === "list"}
            onClick={() => onViewChange("list")}
            className={
              "inline-flex size-8 items-center justify-center rounded-sm " +
              (view === "list"
                ? "bg-store-primary text-white"
                : "text-store-muted hover:text-store-primary")
            }
          >
            <List size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
