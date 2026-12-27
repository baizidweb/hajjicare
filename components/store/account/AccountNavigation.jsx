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
  { label: "Dashboard", href: "/account", icon: LayoutDashboard },
  { label: "My orders", href: "/account/orders", icon: Package },
  { label: "Saved addresses", href: "/account/addresses", icon: MapPin },
  { label: "Wishlist", href: "/account/wishlist", icon: Heart },
  { label: "My reviews", href: "/account/reviews", icon: Star },
  { label: "Profile & settings", href: "/account/profile", icon: UserRound },
];

export default function AccountNavigation({ onNavigate }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Customer account" className="space-y-1">
      {links.map(({ label, href, icon: Icon }) => {
        const active = href === "/account"
          ? pathname === href
          : pathname === href || pathname.startsWith(href + "/");

        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={[
              "flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-small font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted hover:bg-background hover:text-primary",
            ].join(" ")}
          >
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
