"use client";

import { usePathname } from "next/navigation";
import { getPath } from "@/components/admin/layout/Sidebar";
import SharedBreadcrumb from "@/components/store/shared/Breadcrumb";

function formatSegment(segment) {
  return decodeURIComponent(segment)
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export default function Breadcrumb({ navigation = [] }) {
  const pathname = usePathname();
  const navItems = navigation.flatMap((group) =>
    group.items.map((item) => ({
      ...item,
      groupLabel: group.label,
      path: getPath(item.href),
    })),
  );
  const matchingItem = navItems
    .filter(
      (item) =>
        pathname === item.path ||
        (item.path !== "/admin" && pathname.startsWith(item.path + "/")),
    )
    .sort((a, b) => b.path.length - a.path.length)[0];

  const items = pathname === "/admin" ? [{ label: "Dashboard" }] : [];
  if (pathname !== "/admin") {
    items.push({ label: "Dashboard", href: "/admin" });

    if (pathname === "/admin/products/new") {
      items.push({ label: "Products" });
      items.push({ label: "All Products", href: "/admin/products" });
      items.push({ label: "New" });
    } else {
      if (matchingItem) {
        if (matchingItem.groupLabel !== "Dashboard")
          items.push({ label: matchingItem.groupLabel });
        items.push({ label: matchingItem.label, href: matchingItem.path });
      }
      const basePath = matchingItem?.path || "/admin";
      pathname
        .slice(basePath.length)
        .split("/")
        .filter(Boolean)
        .forEach((segment) => items.push({ label: formatSegment(segment) }));
    }
  }

  return (
    <SharedBreadcrumb showHome={false} items={items} className="mb-2 min-w-0" />
  );
}
