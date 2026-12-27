"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Heart,
  Info,
  ListTree,
  Menu,
  Phone,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app";
import { useCart } from "@/components/store/cart/CartProvider";
import CartDrawer from "@/components/store/cart/CartDrawer";

const staticNavigationItems = [
  { label: "Offer Zone", href: "/shop?offer=true" },
  { label: "Blogs", href: "/blogs" },
];

function categoryHref(category) {
  return "/collections/" + encodeURIComponent(category.slug);
}

const supportPhone = process.env.NEXT_PUBLIC_SUPPORT_PHONE;
const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

const headerActions = [
  { label: "Sign in", href: "/login", icon: UserRound },
  { label: "Wishlist", href: "/wishlist", icon: Heart },
  { label: "Cart", icon: ShoppingBag },
];

const headerActionClassName =
  "group min-w-12 cursor-pointer flex-col items-center justify-center gap-1 rounded-md px-1 py-2 text-small font-semibold leading-none text-foreground transition-colors duration-200 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:min-w-14 sm:px-1.5 sm:text-small";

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

function WhatsAppIcon({ className = "size-5" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={`size-5 ${className}`}
    >
      <circle cx="12" cy="12" r="10" className="text-success" fill="currentColor" />
      <path
        d="M8.1 6.9c-.3-.1-.7-.1-1 .1-.5.3-1.2 1.1-1.2 2.5 0 1.5 1.1 3.1 1.3 3.3.2.2 2.2 3.5 5.5 4.5 2.7.8 3.3.5 3.9.4.6-.1 1.9-.8 2.2-1.6.3-.8.3-1.4.2-1.5-.1-.1-.3-.2-.7-.4l-2.1-1c-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.6l-.9-2.1c-.2-.5-.4-.5-.6-.5H8.1Z"
        fill="white"
      />
    </svg>
  );
}

function BrandMark() {
  return (
    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-primary text-inverse transition-all duration-200 ease-out group-hover:scale-105 group-hover:bg-primary-hover sm:size-11">
      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        fill="none"
        className="size-7"
      >
        <path
          d="M5.5 11.5 16 6l10.5 5.5v14H5.5v-14Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M5.5 11.5H26.5M5.5 15h21M12 15v10.5m8-10.5v10.5"
          stroke="var(--accent)"
          strokeWidth="1.6"
        />
        <path d="M14 25.5v-6h4v6" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="m16 3.5 1.1 1.7L19 6l-1.9.8L16 8.5l-1.1-1.7L13 6l1.9-.8L16 3.5Z"
          fill="var(--accent)"
        />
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
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(value)}`,
          {
            signal: controller.signal,
            cache: "no-store",
          },
        );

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
    <div
      ref={searchRef}
      className={`relative w-full ${mobile ? "" : "mx-auto max-w-md"}`}
    >
      <form
        action="/shop"
        method="GET"
        role="search"
        onSubmit={submitSearch}
        className="group flex h-11 w-full items-center gap-3 rounded-md border border-border bg-surface px-3.5 transition-all duration-200 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15"
      >
        <Search
          aria-hidden="true"
          size={19}
          className="shrink-0 text-muted transition-colors group-focus-within:text-primary"
        />
        <label
          htmlFor={mobile ? "mobile-store-search" : "store-search"}
          className="sr-only"
        >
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
          className="h-full min-w-0 w-full border-0 bg-transparent p-0 text-small text-foreground outline-none placeholder:text-muted focus:ring-0"
        />
        {loading && (
          <span
            aria-label="Searching"
            className="size-4 animate-spin rounded-md border-2 border-primary/20 border-t-primary"
          />
        )}
      </form>

      {searchOpen && query.trim().length >= 2 && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-md border border-border bg-surface  ">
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
                    className="flex items-center gap-3 px-4 py-3 text-small text-foreground transition-colors hover:bg-background hover:text-primary"
                  >
                    <Search
                      aria-hidden="true"
                      size={15}
                      className="shrink-0 text-muted"
                    />
                    <span className="min-w-0 flex-1 truncate">{item.name}</span>
                    <span className="shrink-0 text-small text-muted">
                      View product
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-4 text-small text-muted">
              {loading
                ? "Searching products..."
                : "No matching products found."}
            </p>
          )}
          <button
            type="button"
            onClick={submitSearch}
            className="flex w-full cursor-pointer items-center justify-center gap-2 border-t border-border bg-background/70 px-4 py-3 text-small font-semibold text-primary transition-colors hover:bg-background"
          >
            View all results for “{query.trim()}”
            <Search size={15} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

function ActionLink({ item, itemCount = 0 }) {
  const Icon = item.icon;
  const { openCart } = useCart();
  const isCart = item.label === "Cart";
  const Action = isCart ? "button" : Link;
  const actionProps = isCart
    ? { type: "button", onClick: openCart }
    : { href: item.href };

  return (
    <Action
      {...actionProps}
      className={`hidden sm:inline-flex ${headerActionClassName}`}
    >
      <span className="relative inline-flex">
        <Icon
          aria-hidden="true"
          size={24}
          strokeWidth={1.8}
          className="size-6 shrink-0 transition-colors group-hover:text-primary"
        />
        {item.label === "Cart" && itemCount > 0 ? (
          <span className="absolute -right-2 -top-2 inline-flex min-w-4 items-center justify-center rounded-md bg-accent px-1 text-small font-bold leading-4 text-deep-green">
            {itemCount > 99 ? "99+" : itemCount}
          </span>
        ) : null}
      </span>
      <span>{item.label}</span>
    </Action>
  );
}

export default function Header({ categories = [], currentUser = null }) {
  const pathname = usePathname();
  const { itemCount, openCart } = useCart();
  const isCustomer = currentUser?.role === "user";
  const accountAction = isCustomer
    ? { label: "My Account", href: "/account", icon: UserRound }
    : headerActions[0];
  const wishlistAction = isCustomer
    ? { label: "Wishlist", href: "/account/wishlist", icon: Heart }
    : headerActions[1];
  const visibleHeaderActions = [
    accountAction,
    wishlistAction,
    headerActions[2],
  ];
  const accountMoreItems = isCustomer
    ? moreItems.map((item) =>
        item.label === "Wishlists"
          ? { ...item, href: "/account/wishlist" }
          : item,
      )
    : moreItems;
  const [activeCategory, setActiveCategory] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState({});
  const rootCategories = categories.filter((category) => !category.parent);
  const navigationItems = [
    staticNavigationItems[0],
    ...rootCategories.map((category) => ({
      ...category,
      label: category.name,
      href: categoryHref(category),
      children: categories.filter((child) => child.parent === category._id),
    })),
    staticNavigationItems[1],
  ];
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);

  useEffect(() => {
    const syncCategory = () =>
      setActiveCategory(
        new URLSearchParams(window.location.search).get("category") || "",
      );
    syncCategory();
    window.addEventListener("popstate", syncCategory);
    return () => window.removeEventListener("popstate", syncCategory);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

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
    <header className="sticky top-0 z-50 bg-surface">
      <div className="border-b border-border">
        <div className="store-container flex min-h-18 items-center justify-between gap-3">
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              aria-label={
                mobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-md text-primary transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <Link
              href="/"
              aria-label={`${APP_CONFIG.name} home`}
              className="group inline-flex items-center gap-2.5 text-subtitle font-extrabold tracking-tight text-primary transition-colors hover:text-accent sm:text-section-title"
            >
              <BrandMark />
              <span>{APP_CONFIG.name}</span>
            </Link>
          </div>

          <div className="hidden w-full max-w-md lg:block">
            <SearchBox />
          </div>
          {/* ==== nav icons */}
          <div className="flex shrink-0 items-center gap-0 sm:gap-1">
            {visibleHeaderActions.map((item) => (
              <ActionLink key={item.label} item={item} itemCount={itemCount} />
            ))}

            <div
              ref={moreRef}
              className="relative"
              onMouseEnter={() => setMoreOpen(true)}
              onMouseLeave={() => setMoreOpen(false)}
            >
              {/* wisht list */}
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-controls="header-more-menu"
                onClick={() => setMoreOpen((open) => !open)}
                className={`relative inline-flex ${headerActionClassName}`}
              >
                <span className="relative inline-flex">
                  <ListTree
                    aria-hidden="true"
                    size={24}
                    strokeWidth={1.8}
                    className="size-6 shrink-0 transition-colors group-hover:text-primary"
                  />
                </span>
                <span>More</span>
              </button>
              {/* more icons */}
              {moreOpen && (
                <div
                  id="header-more-menu"
                  className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-md border border-border bg-surface p-1"
                >
                  {accountMoreItems.map((item) => {
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noopener noreferrer" : undefined}
                        onClick={() => setMoreOpen(false)}
                        className="group flex items-center gap-3 rounded-md px-3.5 py-3 text-small font-normal text-muted transition-colors duration-200 hover:bg-background hover:text-primary focus-visible:bg-background focus-visible:text-primary focus-visible:outline-none"
                      >
                        <Icon
                          aria-hidden="true"
                          size={17}
                          strokeWidth={1.7}
                          className={`shrink-0 transition-colors ${item.label === "WhatsApp" ? "" : "text-muted group-hover:text-primary"}`}
                        />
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

      <nav
        aria-label="Main navigation"
        className="hidden bg-primary lg:block"
      >
        <div className="store-container overflow-x-auto">
          <ul className="flex min-h-12 min-w-max items-center gap-8 xl:gap-10">
            {navigationItems.map((item) => {
              const active = item.slug
                ? activeCategory === item.slug ||
                  item.children.some((child) => child.slug === activeCategory)
                : pathname === item.href;
              return (
                <li
                  key={item._id || item.label}
                  className="group relative shrink-0"
                >
                  <Link
                    href={item.href}
                    className={`inline-flex min-h-12 items-center gap-1.5 text-small font-semibold transition-colors ${active ? "text-accent" : "text-inverse/90 hover:text-accent"}`}
                  >
                    {item.label}
                    {item.children?.length > 0 && (
                      <ChevronDown
                        size={14}
                        className="transition-transform group-hover:rotate-180"
                      />
                    )}
                  </Link>
                  {item.children?.length > 0 && (
                    <div className="invisible absolute left-0 top-full z-50 min-w-52 translate-y-2 rounded-md border border-border bg-surface p-1 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                      {item.children.map((child) => (
                        <Link
                          key={child._id}
                          href={categoryHref(child)}
                          className={`block rounded-md px-3.5 py-2.5 text-small hover:bg-background hover:text-primary ${activeCategory === child.slug ? "font-semibold text-primary" : "text-foreground"}`}
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      <div
        className={`fixed inset-0 z-50 lg:hidden ${mobileMenuOpen ? "pointer-events-auto" : "pointer-events-none"}`}
        aria-hidden={!mobileMenuOpen}
      >
        <button
          type="button"
          aria-label="Close navigation menu"
          tabIndex={mobileMenuOpen ? 0 : -1}
          onClick={() => setMobileMenuOpen(false)}
          className={`absolute inset-0 size-full bg-foreground/30 transition-opacity duration-300 ${mobileMenuOpen ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          id="mobile-store-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation drawer"
          className={`absolute inset-y-0 left-0 w-4/5 max-w-80 overflow-y-auto overscroll-contain bg-surface px-3 pb-5 pt-[76px]   transition-transform duration-300 ease-out motion-reduce:transition-none ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="mb-3">
            <SearchBox mobile onNavigate={() => setMobileMenuOpen(false)} />
          </div>
          <nav aria-label="Mobile navigation">
            <p className="mb-1.5 px-2 text-small font-bold uppercase tracking-wide text-muted">
              Shop by category
            </p>
            <ul className="overflow-hidden rounded-md border border-border bg-surface">
              {navigationItems.map((item) => (
                <li
                  key={item._id || item.label}
                  className="border-b border-border last:border-b-0"
                >
                  <div className="flex min-h-10 items-center">
                    <Link
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex min-h-10 min-w-0 flex-1 items-center px-3 text-small font-semibold hover:bg-background hover:text-primary ${item.slug && (activeCategory === item.slug || item.children.some((child) => child.slug === activeCategory)) ? "text-primary" : "text-foreground"}`}
                    >
                      {item.label}
                    </Link>
                    {item.children?.length > 0 && (
                      <button
                        type="button"
                        aria-label={`Toggle ${item.label} subcategories`}
                        aria-expanded={Boolean(mobileExpanded[item._id])}
                        onClick={() =>
                          setMobileExpanded((current) => ({
                            ...current,
                            [item._id]: !current[item._id],
                          }))
                        }
                        className="inline-flex size-10 cursor-pointer items-center justify-center text-muted hover:text-primary"
                      >
                        <ChevronDown
                          size={16}
                          className={`transition-transform ${mobileExpanded[item._id] ? "rotate-180" : ""}`}
                        />
                      </button>
                    )}
                  </div>
                  {item.children?.length > 0 && mobileExpanded[item._id] && (
                    <ul className="border-t border-border bg-background/60 py-1">
                      {item.children.map((child) => (
                        <li key={child._id}>
                          <Link
                            href={categoryHref(child)}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`block px-6 py-2 text-small hover:text-primary ${activeCategory === child.slug ? "font-semibold text-primary" : "text-muted"}`}
                          >
                            {child.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-4 overflow-hidden rounded-md border border-primary/20 bg-surface">
            <p className="flex items-center gap-2 border-b border-primary/10 bg-primary/[0.07] px-3 py-2.5 text-small font-bold uppercase tracking-wide text-primary">
              <span className="size-1.5 rounded-md bg-accent" />
              Quick links
            </p>
            {[...visibleHeaderActions, ...moreItems].map((item) => {
              const Icon = item.icon;
              return item.label === "Cart" ? (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openCart();
                  }}
                  className="group flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 border-b border-border px-3 text-left text-small font-medium text-foreground last:border-b-0 hover:bg-background hover:text-primary"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      size={16}
                      className="text-muted group-hover:text-primary"
                    />
                    {item.label}
                  </span>
                  <ChevronRight
                    size={14}
                    className="text-muted group-hover:text-primary"
                  />
                </button>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className="group flex min-h-10 items-center justify-between gap-2 border-b border-border px-3 text-small font-medium text-foreground last:border-b-0 hover:bg-background hover:text-primary"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      size={16}
                      className="text-muted group-hover:text-primary"
                    />
                    {item.label}
                  </span>
                  <ChevronRight
                    size={14}
                    className="text-muted group-hover:text-primary"
                  />
                </Link>
              );
            })}
          </div>
        </aside>
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
          className={`absolute right-3 top-3 z-50 inline-flex size-10 cursor-pointer items-center justify-center rounded-md bg-surface text-primary  transition-all duration-300 ${mobileMenuOpen ? "translate-x-0 opacity-100" : "translate-x-2 opacity-0"}`}
        >
          <X size={21} />
        </button>
      </div>
      <CartDrawer />
    </header>
  );
}
