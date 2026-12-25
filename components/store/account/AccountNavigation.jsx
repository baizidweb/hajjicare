"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, MapPin, Heart, Star, UserRound } from "lucide-react";

const links = [
  { label: "Dashboard", href: "/account", icon: LayoutDashboard },
  { label: "My orders", href: "/account/orders", icon: Package },
  { label: "Wishlist", href: "/account/wishlist", icon: Heart },
  { label: "Addresses", href: "/account/addresses", icon: MapPin },
  { label: "Product reviews", href: "/account/reviews", icon: Star },
  { label: "Manage profile", href: "/account/profile", icon: UserRound },
];

export default function AccountNavigation({ collapsed = false, onNavigate }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Customer account" className="space-y-0.5">
      {links.map((item) => {
        const Icon = item.icon;
        const active = item.href === "/account"
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(item.href + "/");

        return (
          <Link key={item.href} href={item.href} onClick={onNavigate} aria-current={active ? "page" : undefined} title={collapsed ? item.label : undefined} className={"relative flex min-h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-[11px] font-medium transition-colors " + (collapsed ? "justify-center px-1" : "") + " " + (active ? "bg-[#303030] text-white" : "text-[#666666] hover:bg-store-background hover:text-store-primary")}>
            <Icon size={15} strokeWidth={1.8} />
            {!collapsed ? <span className="truncate">{item.label}</span> : null}
            {!collapsed && active ? <span className="ml-auto text-sm leading-none" aria-hidden="true">→</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
