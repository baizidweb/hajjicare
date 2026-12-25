"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

function buildPages(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((page) => pages.add(page));
  if (current >= total - 2)
    [total - 3, total - 2, total - 1].forEach((page) => pages.add(page));
  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
  const result = [];
  sorted.forEach((page, index) => {
    if (index && page - sorted[index - 1] > 1) result.push("ellipsis-" + page);
    result.push(page);
  });
  return result;
}

export default function Pagination({
  page = 1,
  totalPages = 1,
  param = "page",
  className = "",
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  if (totalPages <= 1) return null;

  const pages = buildPages(page, totalPages);
  function hrefFor(nextPage) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextPage <= 1) params.delete(param);
    else params.set(param, String(nextPage));
    const query = params.toString();
    return query ? pathname + "?" + query : pathname;
  }

  const base =
    "inline-flex size-9 items-center justify-center rounded-md border text-xs font-semibold transition-colors";
  const inactive =
    "border-store-border bg-white text-store-text-secondary hover:border-store-primary hover:text-store-primary";
  const disabled =
    "pointer-events-none border-store-border bg-store-surface-muted text-store-muted/50";

  return (
    <nav
      aria-label="Pagination"
      className={
        "flex flex-wrap items-center justify-center gap-1.5 " + className
      }
    >
      <Link
        aria-label="Previous page"
        aria-disabled={page <= 1}
        href={hrefFor(Math.max(1, page - 1))}
        className={base + " " + (page <= 1 ? disabled : inactive)}
      >
        <ChevronLeft size={16} />
      </Link>
      {pages.map((item) =>
        typeof item === "string" ? (
          <span
            key={item}
            aria-hidden="true"
            className="inline-flex size-8 items-center justify-center text-xs text-store-muted"
          >
            …
          </span>
        ) : (
          <Link
            key={item}
            href={hrefFor(item)}
            aria-current={item === page ? "page" : undefined}
            className={
              base +
              " " +
              (item === page
                ? "border-store-primary bg-store-primary text-white"
                : inactive)
            }
          >
            {item}
          </Link>
        ),
      )}
      <Link
        aria-label="Next page"
        aria-disabled={page >= totalPages}
        href={hrefFor(Math.min(totalPages, page + 1))}
        className={base + " " + (page >= totalPages ? disabled : inactive)}
      >
        <ChevronRight size={16} />
      </Link>
    </nav>
  );
}
