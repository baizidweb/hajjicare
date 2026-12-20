"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  CircleHelp,
  Heart,
  Info,
  List,
  Menu,
  PackageCheck,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app";

const navigationItems = [
  { label: "Offer Zone", href: "/shop?offer=true" },
  { label: "Ihram Package", href: "/shop?category=ihram-package" },
  { label: "Men", href: "/shop?category=men" },
  { label: "Women", href: "/shop?category=women" },
  { label: "Kids", href: "/shop?category=kids" },
  { label: "Travel Accessories", href: "/shop?category=travel-accessories" },
  { label: "Prayer Mate", href: "/shop?category=prayer-mate" },
  { label: "Attar", href: "/shop?category=attar" },
  { label: "Madina Dates", href: "/shop?category=madina-dates" },
  { label: "Blogs", href: "/blogs" },
];

const moreItems = [
  { label: "FAQs", href: "/page/faq", icon: CircleHelp },
  { label: "About us", href: "/page/about-us", icon: Info },
  { label: "Support center", href: "/page/support-center", icon: CircleHelp },
];

const headerActions = [
  { label: "Track order", href: "/track-order", icon: PackageCheck },
  { label: "Sign in", href: "/login", icon: UserRound },
  { label: "Wishlist", href: "/wishlist", icon: Heart },
  { label: "Cart", href: "/cart", icon: ShoppingBag },
];

function ActionLink({ item }) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      className={`${item.label === "Track order" || item.label === "Sign in" ? "hidden md:inline-flex" : "inline-flex"} min-h-10 items-center justify-center gap-2 text-sm font-medium text-store-foreground transition-colors hover:text-store-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-primary`}
    >
      <Icon aria-hidden="true" size={19} strokeWidth={1.8} />
      <span className="hidden 2xl:inline">{item.label}</span>
      <span className="sr-only 2xl:hidden">{item.label}</span>
    </Link>
  );
}

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white">
      <div className="border-b border-store-border">
        <div className="store-container flex min-h-[76px] items-center justify-between gap-4">
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="inline-flex size-10 cursor-pointer items-center justify-center text-store-primary transition-colors hover:bg-store-background focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-store-primary lg:hidden"
            >
              {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
            </button>

            <Link
              href="/"
              aria-label={`${APP_CONFIG.name} home`}
              className="inline-flex items-center gap-2 text-[25px] font-extrabold tracking-tight text-store-primary transition-colors hover:text-store-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-primary sm:text-[28px]"
            >
              {APP_CONFIG.name}
              <span aria-hidden="true" className="mt-1 size-2 rounded-full bg-store-accent" />
            </Link>
          </div>

          <form
            action="/shop"
            method="GET"
            role="search"
            className="mx-auto hidden w-full max-w-[520px] lg:flex"
          >
            <label htmlFor="store-search" className="sr-only">
              Search products
            </label>
            <div className="flex h-11 w-full items-center gap-3 border-b border-store-border px-2 transition-colors focus-within:border-store-primary">
              <Search aria-hidden="true" size={19} className="shrink-0 text-store-muted" />
              <input
                id="store-search"
                type="search"
                name="q"
                placeholder="Search for Hajj, Umrah & Islamic essentials..."
                className="h-full w-full border-0 bg-white p-0 text-sm text-store-foreground outline-none placeholder:text-store-muted focus:ring-0"
              />
            </div>
          </form>

          <div className="flex shrink-0 items-center gap-3 sm:gap-5 xl:gap-6">
            {headerActions.map((item) => (
              <ActionLink key={item.label} item={item} />
            ))}

            <div className="relative hidden lg:block">
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-controls="header-more-menu"
                onClick={() => setMoreOpen((open) => !open)}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm font-medium text-store-foreground transition-colors hover:text-store-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-primary"
              >
                <List aria-hidden="true" size={20} strokeWidth={1.8} />
                <span className="hidden 2xl:inline">More</span>
                <ChevronDown aria-hidden="true" size={14} className={moreOpen ? "rotate-180 transition-transform" : "transition-transform"} />
              </button>

              {moreOpen && (
                <div
                  id="header-more-menu"
                  className="absolute right-0 top-full z-50 mt-3 w-56 border border-store-border bg-white py-2"
                >
                  {moreItems.map((item) => {
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setMoreOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-store-foreground transition-colors hover:text-store-primary focus-visible:bg-store-background focus-visible:outline-none"
                      >
                        <Icon aria-hidden="true" size={17} className="text-store-primary" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <nav aria-label="Main navigation" className="hidden bg-store-primary lg:block">
        <div className="store-container">
          <ul className="flex min-h-12 items-center justify-between gap-5">
            {navigationItems.map((item) => (
              <li key={item.label} className="shrink-0">
                <Link
                  href={item.href}
                  className="inline-flex min-h-12 items-center text-[13px] font-semibold text-white/90 transition-colors hover:text-[#E2C991] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="absolute inset-x-0 top-full z-50 border-t border-store-border bg-white shadow-lg lg:hidden">
          <div className="store-container max-h-[calc(100dvh-76px)] overflow-y-auto py-4">
            <form action="/shop" method="GET" role="search" className="mb-4">
              <label htmlFor="mobile-store-search" className="sr-only">
                Search products
              </label>
              <div className="flex h-11 items-center gap-3 border border-store-border bg-white px-3 focus-within:border-store-primary">
                <Search aria-hidden="true" size={18} className="text-store-muted" />
                <input
                  id="mobile-store-search"
                  type="search"
                  name="q"
                  placeholder="Search products..."
                  className="h-full w-full border-0 bg-white p-0 text-sm text-store-foreground outline-none placeholder:text-store-muted focus:ring-0"
                />
              </div>
            </form>

            <nav aria-label="Mobile navigation">
              <ul className="grid grid-cols-2 gap-x-4">
                {navigationItems.map((item) => (
                  <li key={item.label} className="border-b border-store-border">
                    <Link
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-11 items-center text-sm font-medium text-store-foreground transition-colors hover:text-store-primary"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-store-border pt-4">
              {headerActions.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 items-center gap-2 px-2 text-sm font-medium text-store-foreground transition-colors hover:text-store-primary"
                  >
                    <Icon aria-hidden="true" size={18} />
                    {item.label}
                  </Link>
                );
              })}
              {moreItems.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 items-center gap-2 px-2 text-sm font-medium text-store-foreground transition-colors hover:text-store-primary"
                  >
                    <Icon aria-hidden="true" size={18} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
