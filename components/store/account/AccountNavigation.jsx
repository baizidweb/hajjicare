"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  MapPin,
  Heart,
  Star,
  UserRound,
} from "lucide-react";

const links = [
  { label: "Overview", href: "/account", icon: LayoutDashboard },
  { label: "My orders", href: "/account/orders", icon: Package },
  { label: "Saved addresses", href: "/account/addresses", icon: MapPin },
  { label: "Wishlist", href: "/account/wishlist", icon: Heart },
  { label: "My reviews", href: "/account/reviews", icon: Star },
  { label: "Profile", href: "/account/profile", icon: UserRound },
];

export default function AccountNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Customer account" className="flex gap-1 overflow-x-auto rounded-lg border border-store-border bg-white p-2 lg:block">
      {links.map((item) => {
        const Icon = item.icon;
        const active = item.href === "/account"
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(item.href + "/");

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={"flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors sm:text-sm lg:gap-3 " + (
              active
                ? "bg-store-primary/[0.07] text-store-primary"
                : "text-store-text-secondary hover:bg-store-background hover:text-store-primary"
            )}
          >
            <Icon size={17} strokeWidth={1.8} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
