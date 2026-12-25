"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown, Grid2X2, List, SlidersHorizontal } from "lucide-react";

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
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex size-8 cursor-pointer items-center justify-center rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary/30 focus-visible:ring-offset-1 ${
        active
          ? "bg-store-primary/10 text-store-primary"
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
  heading = "",
  showFilters = true,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedSort = searchParams.get("sort") || "featured";
  const view = searchParams.get("view") === "list" ? "list" : "grid";

  function handleViewChange(nextView) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextView === "grid") params.delete("view");
    else params.set("view", nextView);
    router.replace(pathname + (params.size ? `?${params.toString()}` : ""), { scroll: false });
  }

  function openFilters() {
    const params = new URLSearchParams(searchParams.toString());
    params.set("filters", "1");
    router.replace(pathname + `?${params.toString()}`, { scroll: false });
  }
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.max(1, Number(limit) || 24);
  const safeTotal = Math.max(0, Number(total) || 0);
  const firstProduct = safeTotal === 0 ? 0 : (safePage - 1) * safeLimit + 1;
  const lastProduct = Math.min(safePage * safeLimit, safeTotal);

  function handleSortChange(event) {
    const params = new URLSearchParams(searchParams.toString());
    const nextSort = event.target.value;

    if (nextSort === "featured") {
      params.delete("sort");
    } else {
      params.set("sort", nextSort);
    }

    params.delete("page");

    router.replace(pathname + (params.size ? `?${params.toString()}` : ""), {
      scroll: false,
    });
  }

  return (
    <div className="flex flex-col gap-3 rounded-md border border-store-border bg-white p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <p className="text-xs text-store-muted">
          {heading ? (
            <>
              <span className="font-semibold text-store-foreground">{heading}</span>
              <span className="ml-1 tabular-nums">({total.toLocaleString("en-BD")} items)</span>
            </>
          ) : (
            <>
              Showing{" "}
              <span className="font-semibold tabular-nums text-store-foreground">
                {firstProduct.toLocaleString("en-BD")}–{lastProduct.toLocaleString("en-BD")}
              </span>{" "}
              of{" "}
              <span className="font-semibold tabular-nums text-store-primary">
                {total.toLocaleString("en-BD")}
              </span>{" "}
              products found
            </>
          )}
        </p>

        <div
          className="flex shrink-0 items-center gap-0.5 rounded-md border border-store-border bg-store-background p-0.5 sm:hidden"
          aria-label="Product view"
        >
          <ViewButton
            active={view === "grid"}
            label="Grid view"
            onClick={() => handleViewChange("grid")}
          >
            <Grid2X2 size={15} />
          </ViewButton>
          <ViewButton
            active={view === "list"}
            label="List view"
            onClick={() => handleViewChange("list")}
          >
            <List size={16} />
          </ViewButton>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        {showFilters && <button
          type="button"
          onClick={openFilters}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-md border border-store-border bg-white px-3 text-xs font-semibold text-store-text-secondary transition-colors hover:border-store-primary/40 hover:bg-store-background hover:text-store-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary/20 lg:hidden"
        >
          <SlidersHorizontal size={14} />
          Filters
        </button>}

        <label className="relative flex min-w-0 items-center">
          <span className="sr-only">Sort products</span>
          <ArrowUpDown
            size={14}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 text-store-primary"
          />
          <select
            value={selectedSort}
            onChange={handleSortChange}
            aria-label="Sort products"
            className="h-9 min-w-0 cursor-pointer appearance-none rounded-md border border-store-border bg-white py-0 pl-9 pr-3 text-xs font-semibold text-store-text-secondary outline-none transition-colors hover:border-store-primary/40 hover:bg-store-background focus:border-store-primary focus:ring-2 focus:ring-store-primary/15"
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
            onClick={() => handleViewChange("grid")}
          >
            <Grid2X2 size={15} />
          </ViewButton>
          <ViewButton
            active={view === "list"}
            label="List view"
            onClick={() => handleViewChange("list")}
          >
            <List size={16} />
          </ViewButton>
        </div>
      </div>
    </div>
  );
}
