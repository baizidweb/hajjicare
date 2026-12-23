"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export default function Breadcrumb({
  items = [],
  className = "",
  homeLabel = "Home",
  showHome = true,
}) {
  const crumbs = showHome ? [{ label: homeLabel, href: "/" }, ...items] : items;

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-[13px]">
        {crumbs.map((item, index) => {
          const current = index === crumbs.length - 1;
          return (
            <li
              key={item.href || item.label}
              className="inline-flex min-w-0 items-center gap-2"
            >
              {index > 0 ? (
                <ChevronRight
                  size={13}
                  className="shrink-0 text-store-muted/70"
                  aria-hidden="true"
                />
              ) : null}
              {item.href && !current ? (
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1.5 text-store-muted transition-colors hover:text-store-primary"
                >
                  {showHome && index === 0 ? (
                    <Home size={13} aria-hidden="true" />
                  ) : null}
                  <span>{item.label}</span>
                </Link>
              ) : (
                <span
                  aria-current={current ? "page" : undefined}
                  className={
                    "truncate " +
                    (current
                      ? "font-semibold text-store-foreground"
                      : "text-store-muted")
                  }
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
