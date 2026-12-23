"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Grid2X2, List, SlidersHorizontal } from "lucide-react";

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest arrivals" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
];

function ViewButton({ active, label, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex size-8 cursor-pointer items-center justify-center rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary/30 focus-visible:ring-offset-1 ${
        active
          ? "bg-store-primary text-white"
          : "text-store-muted hover:bg-store-surface-muted hover:text-store-primary"
      }`}
    >
      {children}
    </button>
  );
}

export default function Toolbar({
  total = 0,
  page = 1,
  limit = 24,
  view = "grid",
  onViewChange,
  onFilterClick,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const firstProduct = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastProduct = Math.min(page * limit, total);
  const selectedSort = searchParams.get("sort") || "featured";

  function handleSortChange(event) {
    const params = new URLSearchParams(searchParams.toString());
    const nextSort = event.target.value;

    if (nextSort === "featured") {
      params.delete("sort");
    } else {
      params.set("sort", nextSort);
    }

    params.delete("page");

    router.replace(
      pathname + (params.size ? `?${params.toString()}` : ""),
      { scroll: false },
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-md border border-store-border bg-white p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <p className="text-xs text-store-muted">
          Showing{" "}
          <span className="font-semibold tabular-nums text-store-foreground">
            {firstProduct.toLocaleString("en-BD")}–{lastProduct.toLocaleString("en-BD")}
          </span>{" "}
          of{" "}
          <span className="font-semibold tabular-nums text-store-primary">
            {total.toLocaleString("en-BD")}
          </span>{" "}
          products
        </p>

        <div
          className="flex shrink-0 items-center gap-0.5 rounded-md border border-store-border bg-store-background p-0.5 sm:hidden"
          aria-label="Product view"
        >
          <ViewButton
            active={view === "grid"}
            label="Grid view"
            onClick={() => onViewChange("grid")}
          >
            <Grid2X2 size={15} />
          </ViewButton>
          <ViewButton
            active={view === "list"}
            label="List view"
            onClick={() => onViewChange("list")}
          >
            <List size={16} />
          </ViewButton>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <button
          type="button"
          onClick={onFilterClick}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-md border border-store-border bg-white px-3 text-xs font-semibold text-store-text-secondary transition-colors hover:border-store-primary/40 hover:bg-store-background hover:text-store-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary/20 lg:hidden"
        >
          <SlidersHorizontal size={14} />
          Filters
        </button>

        <label className="flex min-w-0 items-center gap-2">
          <span className="hidden text-xs text-store-muted sm:inline">
            Sort by
          </span>
          <span className="sr-only">Sort products</span>
          <select
            value={selectedSort}
            onChange={handleSortChange}
            className="h-9 min-w-0 cursor-pointer rounded-md border border-store-border bg-white px-3 text-xs font-medium text-store-foreground outline-none transition-colors hover:border-store-primary/40 focus:border-store-primary focus:ring-2 focus:ring-store-primary/15"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <div
          className="hidden shrink-0 items-center gap-0.5 rounded-md border border-store-border bg-store-background p-0.5 sm:flex"
          aria-label="Product view"
        >
          <ViewButton
            active={view === "grid"}
            label="Grid view"
            onClick={() => onViewChange("grid")}
          >
            <Grid2X2 size={15} />
          </ViewButton>
          <ViewButton
            active={view === "list"}
            label="List view"
            onClick={() => onViewChange("list")}
          >
            <List size={16} />
          </ViewButton>
        </div>
      </div>
    </div>
  );
}
