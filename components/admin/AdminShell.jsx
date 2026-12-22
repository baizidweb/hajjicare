"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ArrowDownToLine,
  ArrowUpDown,
  Bell,
  Bike,
  Boxes,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  CreditCard,
  FileClock,
  FileText,
  FolderTree,
  Globe,
  Image,
  LayoutDashboard,
  Menu,
  MessageSquareWarning,
  Package,
  PanelLeftClose,
  ReceiptText,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tags,
  TicketPercent,
  Truck,
  UserCog,
  Users,
  Wallet,
  X,
  MapPinned,
  Megaphone,
  Layers,
  Mail,
} from "lucide-react";

const navigation = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    items: [{ label: "Overview", href: "/admin", icon: LayoutDashboard }],
  },
  {
    label: "Catalog",
    icon: Package,
    items: [
      { label: "All Products", href: "/admin/products", icon: Package },
      { label: "Categories", href: "/admin/categories", icon: FolderTree },
      { label: "Brands", href: "/admin/brands", icon: Tags },
      { label: "Inventory", href: "/admin/inventory", icon: Boxes },
      { label: "Import & Export", href: "/admin/catalog/import-export", icon: ArrowUpDown },
      { label: "Bundles", href: "/admin/catalog/bundles", icon: Layers },
      { label: "Reviews", href: "/admin/reviews", icon: Star },
      { label: "Media", href: "/admin/media", icon: Image },
    ],
  },
  {
    label: "Orders",
    icon: ShoppingBag,
    items: [
      { label: "All Orders", href: "/admin/orders", icon: ShoppingBag },
      { label: "Pending", href: "/admin/orders?status=pending", icon: FileClock },
      { label: "Processing", href: "/admin/orders?status=processing", icon: Activity },
      { label: "Shipped", href: "/admin/orders?status=shipped", icon: Truck },
      { label: "Delivered", href: "/admin/orders?status=delivered", icon: Package },
      { label: "Cancelled", href: "/admin/orders?status=cancelled", icon: X },
      { label: "Invoices", href: "/admin/orders/invoices", icon: ReceiptText },
      { label: "Returns", href: "/admin/orders/returns", icon: RotateCcw },
    ],
  },
  {
    label: "Customers",
    icon: Users,
    items: [
      { label: "All Customers", href: "/admin/customers", icon: Users },
      { label: "Addresses", href: "/admin/customers/addresses", icon: MapPinned },
      { label: "Complaints", href: "/admin/customers/complaints", icon: MessageSquareWarning },
      { label: "Wishlists", href: "/admin/customers/wishlists", icon: Star },
    ],
  },
  {
    label: "Delivery",
    icon: Truck,
    items: [
      { label: "Assignments", href: "/admin/delivery/assignments", icon: ClipboardList },
      { label: "Riders", href: "/admin/delivery/riders", icon: Bike },
      { label: "Pickup", href: "/admin/delivery/pickup", icon: Package },
      { label: "Zones", href: "/admin/delivery/zones", icon: MapPinned },
    ],
  },
  {
    label: "Marketing",
    icon: Megaphone,
    items: [
      { label: "Coupons", href: "/admin/coupons", icon: TicketPercent },
      { label: "Banners", href: "/admin/banners", icon: Image },
      { label: "Blog", href: "/admin/blog", icon: FileText },
      { label: "Notifications", href: "/admin/notifications", icon: Bell },
      { label: "Abandoned Carts", href: "/admin/marketing/abandoned-carts", icon: ShoppingBag },
    ],
  },
  {
    label: "Reports",
    icon: ChartNoAxesCombined,
    items: [
      { label: "Sales", href: "/admin/reports/sales", icon: ChartNoAxesCombined },
      { label: "Performance", href: "/admin/reports/performance", icon: Activity },
      { label: "Insights", href: "/admin/reports/insights", icon: Activity },
      { label: "Inventory", href: "/admin/reports/inventory", icon: Boxes },
      { label: "Customer Reports", href: "/admin/reports/customers", icon: Users },
    ],
  },
  {
    label: "Payments",
    icon: Wallet,
    items: [
      { label: "Transactions", href: "/admin/payments/transactions", icon: ArrowDownToLine },
      { label: "Methods", href: "/admin/payments/methods", icon: CreditCard },
      { label: "Refunds", href: "/admin/payments/refunds", icon: RotateCcw },
      { label: "Payouts", href: "/admin/payments/payouts", icon: CircleDollarSign },
    ],
  },
  {
    label: "Users",
    icon: UserCog,
    items: [
      { label: "Admin Users", href: "/admin/users?type=admin", icon: ShieldCheck },
      { label: "Manager Users", href: "/admin/users?type=manager", icon: UserCog },
      { label: "Delivery Staff", href: "/admin/users?type=delivery", icon: Truck },
      { label: "Roles & Permissions", href: "/admin/users/roles", icon: ShieldCheck },
      { label: "Activity Log", href: "/admin/users/audit-log", icon: FileClock },
    ],
  },
  {
    label: "Settings",
    icon: Settings,
    items: [
      { label: "Storefront", href: "/admin/navigation", icon: Globe },
      { label: "General", href: "/admin/settings", icon: Settings },
      { label: "Tax", href: "/admin/settings/tax", icon: ReceiptText },
      { label: "Integrations", href: "/admin/settings/integrations", icon: Layers },
      { label: "Email Templates", href: "/admin/settings/templates", icon: Mail },
      { label: "SEO", href: "/admin/settings/seo", icon: Globe },
    ],
  },
];

function getPath(href) {
  return href.split("?")[0];
}

function getActiveGroup(pathname) {
  for (const group of navigation) {
    if (group.items.some((item) => {
      const path = getPath(item.href);
      return path === "/admin"
        ? pathname === "/admin"
        : pathname === path || pathname.startsWith(`${path}/`);
    })) {
      return group.label;
    }
  }

  return "Dashboard";
}

function Brand({ collapsed }) {
  return (
    <Link
      href="/admin"
      className="relative flex h-[76px] shrink-0 items-center gap-3 border-b border-white/10 bg-black/[0.06] px-5"
      aria-label="HajjiCare admin home"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-[#C8A96B]/45 bg-[#C8A96B]/10 text-lg font-bold text-[#E7D6B2]">
        H
      </span>
      <span className={`min-w-0 overflow-hidden whitespace-nowrap transition-all duration-200 ${collapsed ? "w-0 opacity-0" : "w-auto opacity-100"}`}>
        <span className="block text-[15px] font-semibold tracking-wide text-white">HajjiCare</span>
        <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.2em] text-[#E7D6B2]">Admin workspace</span>
      </span>
    </Link>
  );
}

function SidebarContent({ collapsed, onNavigate }) {
  const pathname = usePathname();
  const activeGroup = getActiveGroup(pathname);
  const [expandedGroup, setExpandedGroup] = useState("");

  return (
    <>
      <Brand collapsed={collapsed} />

      <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Admin navigation">\n        <p className={`mb-2 px-3 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#E7D6B2]/55 transition-opacity ${collapsed ? "text-center opacity-0" : "opacity-100"}`}>Workspace</p>
        {navigation.map((group, index) => {
          const GroupIcon = group.icon;
          const isExpanded = expandedGroup === group.label;
          const groupIsActive = activeGroup === group.label;

          return (
            <div
              className={`mb-1 last:mb-0 ${index === 3 || index === 6 || index === 8 ? "mt-4 border-t border-white/[0.12] pt-3" : ""}`}
              key={group.label}
            >
              <button
                type="button"
                onClick={() => {
                  if (collapsed) {
                    const firstItem = group.items[0];
                    if (firstItem) window.location.href = firstItem.href;
                    return;
                  }
                  setExpandedGroup((current) => current === group.label ? "" : group.label);
                }}
                aria-expanded={!collapsed && isExpanded}
                title={collapsed ? group.label : undefined}
                className={`group relative flex h-11 w-full cursor-pointer items-center gap-3 overflow-hidden rounded-md border-0 px-3 text-left text-[13px] font-semibold tracking-[0.01em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C8A96B] ${
                  groupIsActive
                    ? "bg-transparent text-white"
                    : "bg-transparent text-white/85 hover:bg-white/8 hover:text-white"
                } ${collapsed ? "justify-center" : ""}`}
              >
                <GroupIcon className={`size-[18px] shrink-0 transition-colors ${groupIsActive ? "text-[#C8A96B]" : "text-white/55 group-hover:text-[#E7D6B2]"}`} strokeWidth={1.8} />
                <span className={`min-w-0 flex-1 overflow-hidden whitespace-nowrap transition-all duration-200 ${collapsed ? "w-0 opacity-0" : "w-auto opacity-100"}`}>
                  {group.label}
                </span>
                {!collapsed ? (
                  <ChevronDown className={`size-4 shrink-0 transition-transform duration-200 ${isExpanded ? "rotate-180" : "rotate-0"}`} />
                ) : null}
              </button>

              {!collapsed ? (
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-in-out ${isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                >
                  <div className="overflow-hidden">
                    <div className="ml-[21px] border-l border-white/[0.16] py-1 pl-3">
                      {group.items.map((item) => {
                        const itemPath = getPath(item.href);
                        const active = itemPath === "/admin"
                          ? pathname === "/admin"
                          : pathname === itemPath || pathname.startsWith(`${itemPath}/`);

                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={onNavigate}
                            aria-current={active ? "page" : undefined}
                            className={`relative flex min-h-9 items-center gap-2.5 rounded-md px-3 py-2 text-[12px] font-medium tracking-[0.005em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80 ${
                              active
                                ? "bg-transparent text-[#E7D6B2] before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-[#C8A96B]"
                                : "text-white/65 hover:bg-white/[0.045] hover:text-white"
                            }`}
                          >
                            <span className="min-w-0">{item.label}</span>
                            {active ? <span className="ml-auto size-1.5 shrink-0 rounded-full bg-[#C8A96B]" /> : null}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-white/10 bg-black/[0.05] p-3">
        <Link
          href="/"
          target="_blank"
          className={`flex h-11 items-center gap-3 rounded-md px-3 text-[13px] font-medium text-white/75 transition-colors hover:bg-white/[0.06] hover:text-white ${collapsed ? "justify-center" : ""}`}
          title={collapsed ? "View storefront" : undefined}
        >
          <Globe className="size-[18px] shrink-0" strokeWidth={1.8} />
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
      const match = group.items.find((item) => {
        const path = getPath(item.href);
        return path === "/admin"
          ? pathname === "/admin"
          : pathname === path || pathname.startsWith(`${path}/`);
      });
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
    <div className="min-h-screen bg-[#F7F8F5] text-slate-800">
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col bg-gradient-to-b from-[#0D6242] via-[#0B5B3B] to-[#08452F] text-white transition-[width] duration-300 ease-in-out md:flex ${collapsed ? "w-[76px]" : "w-[264px]"}`}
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
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(86vw,300px)] flex-col bg-gradient-to-b from-[#0D6242] via-[#0B5B3B] to-[#08452F] text-white transition-transform duration-300 ease-out md:hidden ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
        aria-label="Admin navigation"
        aria-hidden={!mobileOpen}
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <SidebarContent collapsed={false} onNavigate={() => setMobileOpen(false)} />
        </div>
      </aside>

      <div className={`min-h-screen min-w-0 transition-[margin] duration-300 ease-in-out ${collapsed ? "md:ml-[76px]" : "md:ml-[264px]"}`}>
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#0B5B3B]/10 bg-white/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={handleSidebarToggle}
              aria-label="Toggle sidebar"
              aria-expanded={mobileOpen}
              aria-controls="admin-mobile-sidebar"
              className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#0B5B3B]/15 bg-white text-[#0B5B3B] transition-all duration-200 hover:border-[#C8A96B] hover:bg-[#F7F8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5B3B] focus-visible:ring-offset-2 active:scale-95"
            >
              <span className="relative flex size-5 items-center justify-center">
                <Menu className={`absolute size-5 transition-all duration-200 md:hidden ${mobileOpen ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"}`} />
                <X className={`absolute size-5 transition-all duration-200 md:hidden ${mobileOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-75 opacity-0"}`} />
                <PanelLeftClose className={`absolute hidden size-5 transition-all duration-200 md:block ${collapsed ? "rotate-180 scale-100 opacity-100" : "rotate-0 scale-100 opacity-100"}`} />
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
              className="relative flex size-10 cursor-pointer items-center justify-center rounded-lg text-[#0B5B3B]/70 transition-colors hover:bg-[#F7F8F5] hover:text-[#0B5B3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5B3B]"
            >
              <Bell className="size-[19px]" strokeWidth={1.8} />
              <span className="absolute right-[9px] top-[9px] size-1.5 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>

            <div className="ml-1 flex items-center gap-2 border-l border-[#0B5B3B]/10 pl-3 sm:pl-4">
              <span className="flex size-9 items-center justify-center rounded-full bg-[#F7F8F5] text-xs font-semibold text-[#0B5B3B] ring-1 ring-[#C8A96B]/30">AD</span>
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
