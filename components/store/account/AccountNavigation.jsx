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

export default function AccountNavigation({ collapsed = false, onNavigate }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Customer account" className="space-y-1">
      {links.map((item) => {
        const Icon = item.icon;
        const active = item.href === "/account"
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(item.href + "/");

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            title={collapsed ? item.label : undefined}
            className={"flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-xs font-medium transition-colors " + (collapsed ? "justify-center px-1" : "") + " " + (
              active
                ? "bg-white/[0.13] text-white"
                : "text-white/70 hover:bg-white/[0.08] hover:text-white"
            )}
          >
            <Icon size={17} strokeWidth={1.8} />
            {!collapsed ? <span>{item.label}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
