"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { getPath } from "@/components/admin/layout/Sidebar";

function formatSegment(segment) {
  return decodeURIComponent(segment)
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export default function Breadcrumb({ navigation = [] }) {
  const pathname = usePathname();

  if (!pathname || pathname === "/admin") {
    return (
      <nav aria-label="Breadcrumb" className="mb-5">
        <ol className="flex min-w-0 items-center gap-2 text-xs">
          <li className="inline-flex items-center gap-2 text-store-muted">
            <Home size={14} />
            <span>Dashboard</span>
          </li>
        </ol>
      </nav>
    );
  }

  const navItems = navigation.flatMap((group) =>
    group.items.map((item) => ({
      ...item,
      groupLabel: group.label,
      path: getPath(item.href),
    }))
  );

  const matchingItem = navItems
    .filter((item) => pathname === item.path || pathname.startsWith(`${item.path}/`))
    .sort((a, b) => b.path.length - a.path.length)[0];

  const crumbs = [{ label: "Dashboard", href: "/admin" }];

  if (matchingItem) {
    if (matchingItem.groupLabel !== "Dashboard") {
      crumbs.push({
        label: matchingItem.groupLabel,
        href: null,
      });
    }

    crumbs.push({
      label: matchingItem.label,
      href: matchingItem.path,
    });
  }

  const matchedPath = matchingItem?.path || "/admin";
  const remainingSegments = pathname
    .slice(matchedPath.length)
    .split("/")
    .filter(Boolean);

  remainingSegments.forEach((segment, index) => {
    crumbs.push({
      label: formatSegment(segment),
      href: null,
      current: index === remainingSegments.length - 1,
    });
  });

  return (
    <nav aria-label="Breadcrumb" className="mb-5 min-w-0">
      <ol className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          const isDashboard = index === 0;

          return (
            <li key={`${crumb.label}-${index}`} className="inline-flex min-w-0 items-center gap-2">
              {index > 0 ? <ChevronRight size={13} className="shrink-0 text-store-muted/70" /> : null}
              {crumb.href && !isLast ? (
                <Link
                  href={crumb.href}
                  className="inline-flex items-center gap-1.5 text-store-muted transition-colors hover:text-store-primary"
                >
                  {isDashboard ? <Home size={13} /> : null}
                  <span>{crumb.label}</span>
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={isLast ? "truncate font-semibold text-store-foreground" : "text-store-muted"}
                >
                  {crumb.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
