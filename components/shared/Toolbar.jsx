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
      className={`inline-flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-1 ${
        active
          ? "bg-primary-subtle text-primary"
          : "text-muted hover:bg-surface-muted hover:text-primary"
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
    <div className="flex flex-col gap-3 rounded-md border border-border bg-surface p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <p className="text-small text-muted">
          {heading ? (
            <>
              <span className="font-semibold text-foreground">{heading}</span>
              <span className="ml-1 tabular-nums">({total.toLocaleString("en-BD")} items)</span>
            </>
          ) : (
            <>
              Showing{" "}
              <span className="font-semibold tabular-nums text-foreground">
                {firstProduct.toLocaleString("en-BD")}–{lastProduct.toLocaleString("en-BD")}
              </span>{" "}
              of{" "}
              <span className="font-semibold tabular-nums text-primary">
                {total.toLocaleString("en-BD")}
              </span>{" "}
              products found
            </>
          )}
        </p>

        <div
          className="flex shrink-0 items-center gap-0.5 rounded-md border border-border bg-background p-0.5 sm:hidden"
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
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-3 text-small font-semibold text-secondary transition-colors hover:border-primary/40 hover:bg-background hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 lg:hidden"
        >
          <SlidersHorizontal size={14} />
          Filters
        </button>}

        <label className="relative flex min-w-0 items-center">
          <span className="sr-only">Sort products</span>
          <ArrowUpDown
            size={14}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 text-primary"
          />
          <select
            value={selectedSort}
            onChange={handleSortChange}
            aria-label="Sort products"
            className="h-9 min-w-0 cursor-pointer appearance-none rounded-md border border-border bg-surface py-0 pl-9 pr-3 text-small font-semibold text-secondary outline-none transition-colors hover:border-primary/40 hover:bg-background focus:border-primary focus:ring-2 focus:ring-primary/15"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <div
          className="hidden shrink-0 items-center gap-0.5 rounded-md border border-border bg-background p-0.5 sm:flex"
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
