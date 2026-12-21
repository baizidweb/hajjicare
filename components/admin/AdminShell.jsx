"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Boxes,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderTree,
  Image,
  LayoutDashboard,
  Menu,
  Navigation,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Palette,
  Search,
  Settings,
  ShoppingBag,
  Star,
  Tags,
  TicketPercent,
  Users,
  X,
} from "lucide-react";

const navigation = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", href: "/admin", icon: LayoutDashboard },
    ],
  },
  {
    label: "Catalog",
    items: [
      { label: "Products", href: "/admin/products", icon: Package },
      { label: "Categories", href: "/admin/categories", icon: FolderTree },
      { label: "Brands", href: "/admin/brands", icon: Tags },
      { label: "Inventory", href: "/admin/inventory", icon: Boxes },
    ],
  },
  {
    label: "Sales",
    items: [
      { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
      { label: "Coupons", href: "/admin/coupons", icon: TicketPercent },
      { label: "Customers", href: "/admin/customers", icon: Users },
    ],
  },
  {
    label: "Storefront",
    items: [
      { label: "Navigation", href: "/admin/navigation", icon: Navigation },
      { label: "Pages", href: "/admin/pages", icon: FileText },
      { label: "Banners", href: "/admin/banners", icon: Image },
      { label: "Reviews", href: "/admin/reviews", icon: Star },
      { label: "Themes", href: "/admin/themes", icon: Palette },
    ],
  },
  {
    label: "Insights & System",
    items: [
      { label: "Reports", href: "/admin/reports", icon: ChartNoAxesCombined },
      { label: "Users", href: "/admin/users", icon: Users },
      { label: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
];

function Brand({ collapsed }) {
  return (
    <Link
      href="/admin"
      className="flex h-[72px] shrink-0 items-center gap-3 border-b border-white/10 px-5"
      aria-label="HajjiCare admin home"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white text-lg font-bold text-[#4F46E5] ">
        H
      </span>
      <span
        className={`min-w-0 overflow-hidden whitespace-nowrap transition-all duration-200 ${collapsed ? "w-0 opacity-0" : "w-auto opacity-100"}`}
      >
        <span className="block text-[15px] font-semibold tracking-wide text-white">HajjiCare</span>
        <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.2em] text-indigo-200">Admin workspace</span>
      </span>
    </Link>
  );
}

function SidebarContent({ collapsed, onNavigate }) {
  const pathname = usePathname();

  return (
    <>
      <Brand collapsed={collapsed} />

      <nav className="admin-scrollbar flex-1 overflow-y-auto px-3 py-5" aria-label="Admin navigation">
        {navigation.map((group, index) => (
          <div
            className={`mb-5 last:mb-0 ${index > 0 ? "border-t border-white/10 pt-4" : ""}`}
            key={group.label}
          >
            <p
              className={`mb-2 overflow-hidden px-3 text-[10px] font-semibold uppercase tracking-[0.17em] text-indigo-200/75 transition-all duration-200 ${collapsed ? "h-0 opacity-0" : "h-4 opacity-100"}`}
            >
              {group.label}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    title={collapsed ? item.label : undefined}
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex h-11 items-center gap-3 overflow-hidden border-l-[3px] px-3 text-[13px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80 ${
                      active
                        ? "border-white bg-white/12 text-white"
                        : "border-transparent text-indigo-100 hover:border-white/40 hover:bg-white/8 hover:text-white"
                    } ${collapsed ? "justify-center" : ""}`}
                  >
                    <Icon className="size-[18px] shrink-0" strokeWidth={1.8} />
                    <span
                      className={`overflow-hidden whitespace-nowrap transition-all duration-200 ${collapsed ? "w-0 opacity-0" : "w-auto opacity-100"}`}
                    >
                      {item.label}
                    </span>
                    {active && !collapsed ? (
                      <ChevronRight className="ml-auto size-3.5 shrink-0 text-indigo-200" />
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/10 p-3">
        <Link
          href="/"
          target="_blank"
          className={`flex h-11 items-center gap-3 px-3 text-[13px] font-medium text-indigo-100 transition-colors hover:bg-white/8 hover:text-white ${collapsed ? "justify-center" : ""}`}
          title={collapsed ? "View storefront" : undefined}
        >
          <ExternalLink className="size-[18px] shrink-0" strokeWidth={1.8} />
          <span className={`overflow-hidden whitespace-nowrap transition-all duration-200 ${collapsed ? "w-0 opacity-0" : "w-auto opacity-100"}`}>
            View storefront
          </span>
        </Link>
      </div>
    </>
  );
}

export default function AdminShell({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const pageTitle = useMemo(() => {
    for (const group of navigation) {
      const match = group.items.find((item) =>
        item.href === "/admin"
          ? pathname === "/admin"
          : pathname === item.href || pathname.startsWith(`${item.href}/`)
      );
      if (match) return match.label;
    }
    return "Dashboard";
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMobileOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  function handleSidebarToggle() {
    if (window.matchMedia("(min-width: 768px)").matches) {
      setCollapsed((current) => !current);
      return;
    }

    setMobileOpen((current) => !current);
  }

  return (
    <div className="min-h-screen bg-[#F5F6FA] text-slate-800">
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col bg-[#4F46E5] text-white transition-[width] duration-300 ease-in-out md:flex ${collapsed ? "w-[76px]" : "w-[264px]"}`}
      >
        <SidebarContent collapsed={collapsed} />
      </aside>

      <div
        className={`fixed inset-0 z-40 bg-slate-950/45 transition-opacity duration-300 md:hidden ${mobileOpen ? "visible opacity-100" : "invisible opacity-0"}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="admin-mobile-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(86vw,300px)] flex-col bg-[#4F46E5] text-white  transition-transform duration-300 ease-out md:hidden ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
        aria-label="Admin navigation"
        aria-hidden={!mobileOpen}
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <SidebarContent collapsed={false} onNavigate={() => setMobileOpen(false)} />
        </div>
      </aside>

      <div className={`min-h-screen min-w-0 transition-[margin] duration-300 ease-in-out ${collapsed ? "md:ml-[76px]" : "md:ml-[264px]"}`}>
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={handleSidebarToggle}
              aria-label="Toggle sidebar"
              aria-expanded={mobileOpen}
              aria-controls="admin-mobile-sidebar"
              className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#4F46E5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 active:scale-95"
            >
              <span className="relative flex size-5 items-center justify-center">
                <Menu className={`absolute size-5 transition-all duration-200 md:hidden ${mobileOpen ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"}`} />
                <X className={`absolute size-5 transition-all duration-200 md:hidden ${mobileOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-75 opacity-0"}`} />
                <PanelLeftClose className={`absolute hidden size-5 transition-all duration-200 md:block ${collapsed ? "rotate-180 scale-100 opacity-100" : "rotate-0 scale-100 opacity-100"}`} />
                <PanelLeftOpen className="absolute hidden size-5 opacity-0 md:hidden" />
              </span>
            </button>

            <div className="min-w-0">
              <p className="truncate text-[11px] font-medium uppercase tracking-[0.13em] text-slate-400">HajjiCare / Admin</p>
              <h1 className="truncate text-[15px] font-semibold text-slate-800 sm:text-base">{pageTitle}</h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <label className="hidden h-10 w-56 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 transition-colors focus-within:border-indigo-300 focus-within:bg-white lg:flex">
              <Search className="size-4 text-slate-400" />
              <input
                type="search"
                placeholder="Search anything..."
                className="min-w-0 flex-1 border-0 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
                aria-label="Search admin"
              />
              <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400">⌘ K</kbd>
            </label>

            <button
              type="button"
              aria-label="Notifications"
              className="relative flex size-10 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#4F46E5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Bell className="size-[19px]" strokeWidth={1.8} />
              <span className="absolute right-[9px] top-[9px] size-1.5 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>

            <div className="ml-1 flex items-center gap-2 border-l border-slate-200 pl-3 sm:pl-4">
              <span className="flex size-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-[#4F46E5] ring-1 ring-indigo-100">AD</span>
              <div className="hidden min-w-0 sm:block">
                <p className="text-xs font-semibold text-slate-700">Admin</p>
                <p className="mt-0.5 text-[10px] text-slate-400">Workspace</p>
              </div>
              <ChevronDown className="hidden size-3.5 text-slate-400 sm:block" />
            </div>
          </div>
        </header>

        <main className="min-h-[calc(100vh-72px)] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
