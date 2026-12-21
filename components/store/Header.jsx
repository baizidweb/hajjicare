"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  CircleHelp,
  Heart,
  Info,
  ListTree,
  Menu,
  PackageCheck,
  Phone,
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

const supportPhone = process.env.NEXT_PUBLIC_SUPPORT_PHONE;
const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

const headerActions = [
  { label: "Track Order", href: "/track-order", icon: PackageCheck },
  { label: "Sign in", href: "/login", icon: UserRound },
  { label: "Wishlist", href: "/wishlist", icon: Heart },
  { label: "Cart", href: "/cart", icon: ShoppingBag },
];

const moreItems = [
  { label: "Wishlists", href: "/wishlist", icon: Heart },
  { label: "FAQs", href: "/page/faq", icon: CircleHelp },
  { label: "About us", href: "/page/about-us", icon: Info },
  {
    label: "Call Us",
    href: supportPhone ? `tel:${supportPhone}` : "/page/support-center",
    icon: Phone,
  },
  {
    label: "WhatsApp",
    href: whatsappNumber
      ? `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}`
      : "/page/support-center",
    icon: WhatsAppIcon,
    external: Boolean(whatsappNumber),
  },
];

function WhatsAppIcon({ className = "size-[18px]" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={`size-5 ${className}`}>
      <circle cx="12" cy="12" r="10" fill="#25D366" />
      <path
        d="M8.1 6.9c-.3-.1-.7-.1-1 .1-.5.3-1.2 1.1-1.2 2.5 0 1.5 1.1 3.1 1.3 3.3.2.2 2.2 3.5 5.5 4.5 2.7.8 3.3.5 3.9.4.6-.1 1.9-.8 2.2-1.6.3-.8.3-1.4.2-1.5-.1-.1-.3-.2-.7-.4l-2.1-1c-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.6l-.9-2.1c-.2-.5-.4-.5-.6-.5H8.1Z"
        fill="white"
      />
    </svg>
  );
}

function BrandMark() {
  return (
    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-store-primary text-white shadow-sm sm:size-11">
      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        fill="none"
        className="size-7"
      >
        <path d="M5.5 11.5 16 6l10.5 5.5v14H5.5v-14Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M5.5 11.5H26.5M5.5 15h21M12 15v10.5m8-10.5v10.5" stroke="#D9BD83" strokeWidth="1.6" />
        <path d="M14 25.5v-6h4v6" stroke="currentColor" strokeWidth="1.5" />
        <path d="m16 3.5 1.1 1.7L19 6l-1.9.8L16 8.5l-1.1-1.7L13 6l1.9-.8L16 3.5Z" fill="#D9BD83" />
      </svg>
    </span>
  );
}

function SearchBox({ mobile = false, onNavigate }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const value = query.trim();

    if (value.length < 2) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(async () => {
      setLoading(true);

      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(value)}`, {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) throw new Error("Search request failed");

        const data = await response.json();
        setSuggestions(data.items || []);
        setSearchOpen(true);
      } catch (error) {
        if (error.name !== "AbortError") setSuggestions([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    function handlePointerDown(event) {
      if (!searchRef.current?.contains(event.target)) setSearchOpen(false);
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") setSearchOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function submitSearch(event) {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;

    window.location.href = `/shop?q=${encodeURIComponent(value)}`;
    onNavigate?.();
  }

  return (
    <div ref={searchRef} className={`relative w-full ${mobile ? "" : "mx-auto max-w-[430px]"}`}>
      <form
        action="/shop"
        method="GET"
        role="search"
        onSubmit={submitSearch}
        className="group flex h-11 w-full items-center gap-3 rounded-lg border border-store-border bg-white px-3.5 transition-all duration-200 focus-within:border-store-primary focus-within:ring-2 focus-within:ring-store-primary/15 focus-within:shadow-sm"
      >
        <Search aria-hidden="true" size={19} className="shrink-0 text-store-muted transition-colors group-focus-within:text-store-primary" />
        <label htmlFor={mobile ? "mobile-store-search" : "store-search"} className="sr-only">
          Search products
        </label>
        <input
          id={mobile ? "mobile-store-search" : "store-search"}
          type="search"
          name="q"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSearchOpen(true);
          }}
          onFocus={() => query.trim().length >= 2 && setSearchOpen(true)}
          placeholder="Search Hajj, Umrah & Islamic essentials..."
          autoComplete="off"
          className="h-full min-w-0 w-full border-0 bg-transparent p-0 text-sm text-store-foreground outline-none placeholder:text-store-muted focus:ring-0"
        />
        {loading && <span aria-label="Searching" className="size-4 animate-spin rounded-full border-2 border-store-primary/20 border-t-store-primary" />}
      </form>

      {searchOpen && query.trim().length >= 2 && (
        <div className="absolute inset-x-0 top-full z-[60] mt-2 overflow-hidden rounded-lg border border-store-border bg-white shadow-xl shadow-black/10">
          {suggestions.length > 0 ? (
            <ul className="max-h-80 overflow-y-auto py-1">
              {suggestions.map((item) => (
                <li key={item._id}>
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={() => {
                      setSearchOpen(false);
                      onNavigate?.();
                    }}
                    className="flex items-center gap-3 px-4 py-3 text-sm text-store-foreground transition-colors hover:bg-store-background hover:text-store-primary"
                  >
                    <Search aria-hidden="true" size={15} className="shrink-0 text-store-muted" />
                    <span className="min-w-0 flex-1 truncate">{item.name}</span>
                    <span className="shrink-0 text-xs text-store-muted">View product</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-4 text-sm text-store-muted">
              {loading ? "Searching products..." : "No matching products found."}
            </p>
          )}
          <button
            type="button"
            onClick={submitSearch}
            className="flex w-full cursor-pointer items-center justify-center gap-2 border-t border-store-border bg-store-background/70 px-4 py-3 text-sm font-semibold text-store-primary transition-colors hover:bg-store-background"
          >
            View all results for “{query.trim()}”
            <Search size={15} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

function ActionLink({ item }) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      className={`${item.label === "Track Order" || item.label === "Sign in" ? "hidden md:inline-flex" : "hidden sm:inline-flex"} group min-w-[48px] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-[11px] font-semibold leading-none text-store-foreground transition-colors duration-200 hover:text-store-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-primary sm:min-w-[58px] sm:gap-1 sm:px-1.5 sm:text-xs`}
    >
      <Icon aria-hidden="true" size={23} strokeWidth={1.8} className="shrink-0 transition-colors group-hover:text-store-primary sm:size-6" />
      <span>{item.label}</span>
    </Link>
  );
}

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);

  useEffect(() => {
    function handlePointerDown(event) {
      if (!moreRef.current?.contains(event.target)) setMoreOpen(false);
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") setMoreOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-white">
      <div className="border-b border-store-border">
        <div className="store-container flex min-h-[76px] items-center justify-between gap-3">
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg text-store-primary transition-colors hover:bg-store-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-store-primary lg:hidden"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <Link
              href="/"
              aria-label={`${APP_CONFIG.name} home`}
              className="group inline-flex items-center gap-2.5 text-[22px] font-extrabold tracking-tight text-store-primary transition-colors hover:text-store-accent sm:text-[25px]"
            >
              <BrandMark />
              <span>{APP_CONFIG.name}</span>
            </Link>
          </div>

          <div className="hidden w-full max-w-[430px] lg:block">
            <SearchBox />
          </div>

          <div className="flex shrink-0 items-center gap-0 sm:gap-1">
            {headerActions.map((item) => (
              <ActionLink key={item.label} item={item} />
            ))}

            <div ref={moreRef} className="relative" onMouseEnter={() => setMoreOpen(true)} onMouseLeave={() => setMoreOpen(false)}>
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-controls="header-more-menu"
                onClick={() => setMoreOpen((open) => !open)}
                className="group relative inline-flex min-w-[48px] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-[11px] font-semibold leading-none text-store-foreground transition-colors duration-200 hover:text-store-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-primary sm:min-w-[58px] sm:gap-1 sm:px-1.5 sm:text-xs"
              >
                <span className="relative inline-flex">
                  <ListTree aria-hidden="true" size={24} strokeWidth={1.65} className="transition-colors group-hover:text-store-primary sm:size-6" />
                </span>
                <span>More</span>
              </button>

              {moreOpen && (
                <div
                  id="header-more-menu"
                  className="absolute right-0 top-full z-[70] mt-2 w-60 overflow-hidden rounded-lg border border-store-border bg-white p-1"
                >
                  {moreItems.map((item) => {
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noopener noreferrer" : undefined}
                        onClick={() => setMoreOpen(false)}
                        className="group flex items-center gap-3 rounded-md px-3.5 py-3 text-[13px] font-normal text-store-muted transition-colors duration-200 hover:bg-store-background hover:text-store-primary focus-visible:bg-store-background focus-visible:text-store-primary focus-visible:outline-none"
                      >
                        <Icon aria-hidden="true" size={17} strokeWidth={1.7} className={`shrink-0 transition-colors ${item.label === "WhatsApp" ? "" : "text-store-muted group-hover:text-store-primary"}`} />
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
        <div className="store-container overflow-x-auto">
          <ul className="flex min-h-12 min-w-max items-center justify-start gap-0">
            {navigationItems.map((item) => (
              <li key={item.label} className="shrink-0 pl-5 first:pl-0">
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
        <div className="fixed inset-x-0 bottom-0 top-[76px] z-50 bg-black/25 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 size-full cursor-pointer"
          />
          <div className="relative h-full w-full max-w-[420px] overflow-y-auto overscroll-contain bg-white px-4 py-4 shadow-2xl shadow-black/10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-bold tracking-tight text-store-primary">Explore HajjiCare</span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-store-muted transition-colors hover:bg-store-background hover:text-store-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-store-primary"
              >
                <X size={20} />
              </button>
            </div>
            <div className="mb-4">
              <SearchBox mobile onNavigate={() => setMobileMenuOpen(false)} />
            </div>

            <nav aria-label="Mobile navigation">
              <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-store-muted">Shop by category</p>
              <ul className="divide-y divide-store-border overflow-hidden rounded-lg border border-store-border bg-white">
                {navigationItems.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="group flex min-h-12 items-center justify-between gap-3 px-4 text-sm font-semibold text-store-foreground transition-colors hover:bg-store-background hover:text-store-primary"
                    >
                      {item.label}
                      <ChevronRight aria-hidden="true" size={16} className="text-store-muted transition-transform group-hover:translate-x-0.5 group-hover:text-store-primary" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-5 overflow-hidden rounded-lg border border-store-primary/20 bg-white">
              <p className="flex items-center gap-2 border-b border-store-primary/10 bg-store-primary/[0.07] px-4 py-3 text-xs font-bold uppercase tracking-[0.12em] text-store-primary"><span className="size-1.5 rounded-full bg-store-accent" />Quick links</p>
              {headerActions.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="group flex min-h-12 items-center justify-between gap-3 border-b border-store-border px-4 text-sm font-medium text-store-foreground transition-colors last:border-b-0 hover:bg-store-background hover:text-store-primary"
                  >
                    <span className="flex items-center gap-3"><Icon aria-hidden="true" size={18} className="text-store-muted transition-colors group-hover:text-store-primary" />{item.label}</span>
                    <ChevronRight aria-hidden="true" size={16} className="text-store-muted transition-colors group-hover:translate-x-0.5 group-hover:text-store-primary" />
                  </Link>
                );
              })}
              {moreItems.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className="group flex min-h-12 items-center justify-between gap-3 border-b border-store-border px-4 text-sm font-medium text-store-foreground transition-colors last:border-b-0 hover:bg-store-background hover:text-store-primary"
                  >
                    <span className="flex items-center gap-3"><Icon aria-hidden="true" size={18} className="text-store-muted transition-colors group-hover:text-store-primary" />{item.label}</span>
                    <ChevronRight aria-hidden="true" size={16} className="text-store-muted transition-colors group-hover:translate-x-0.5 group-hover:text-store-primary" />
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
