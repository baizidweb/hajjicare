"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Activity,
  ArrowDownToLine,
  ArrowUpDown,
  Bike,
  Bell,
  Boxes,
  ChartNoAxesCombined,
  ChevronDown,
  CircleDollarSign,
  ClipboardList,
  CreditCard,
  FileClock,
  FileText,
  FolderTree,
  Globe,
  Image,
  LayoutDashboard,
  MessageSquareWarning,
  Package,
  ReceiptText,
  RotateCcw,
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
  Plus,
} from "lucide-react";

export const navigation = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    items: [{ label: "Overview", href: "/admin", icon: LayoutDashboard }],
  },
  {
    label: "Sales",
    icon: ChartNoAxesCombined,
    items: [
      { label: "Sales Overview", href: "/admin/reports/sales", icon: ChartNoAxesCombined },
      { label: "Order Management", href: "/admin/orders", icon: ShoppingBag },
      { label: "Abandoned Carts", href: "/admin/marketing/abandoned-carts", icon: Activity },
      { label: "Coupons & Offers", href: "/admin/coupons", icon: TicketPercent },
    ],
  },
  {
    label: "Products",
    icon: Package,
    items: [
      { label: "All Products", href: "/admin/products", icon: Package },
      { label: "Add New", href: "/admin/products/new", icon: Plus },
      { label: "Categories", href: "/admin/categories", icon: FolderTree },
      { label: "Add New", href: "/admin/categories/new", icon: Plus },
      { label: "Brands", href: "/admin/brands", icon: Tags },
      { label: "Add New", href: "/admin/brands?action=create", icon: Plus },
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

export function getPath(href) {
  return href.split("?")[0];
}

function isNavItemActive(href, pathname, searchParams) {
  const [path, query = ""] = href.split("?");
  if (pathname !== path) return false;

  const expectedParams = new URLSearchParams(query);
  if (expectedParams.size !== searchParams.size) return false;

  return [...expectedParams].every(([key, value]) => searchParams.get(key) === value);
}

function Brand({ collapsed }) {
  return (
    <Link
      href="/admin"
      className={`relative flex h-[76px] shrink-0 items-center rounded-b-none bg-brand-deep-green ${collapsed ? "justify-center gap-0 px-0" : "justify-start gap-3 px-5"}`}
      aria-label="HajjiCare admin home"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-[#C8A96B]/45 bg-[#C8A96B]/10 text-lg font-bold text-[#E7D6B2]">
        H
      </span>
      <span className={`min-w-0 overflow-hidden whitespace-nowrap transition-all duration-200 ${collapsed ? "w-0 opacity-0" : "w-auto opacity-100"}`}>
        <span className="block text-[15px] font-semibold tracking-wide text-white">HajjiCare</span>
      </span>
    </Link>
  );
}

export default function Sidebar({ collapsed, onNavigate, onExpand }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();
  const [expandedGroup, setExpandedGroup] = useState("");
  const [tooltip, setTooltip] = useState(null);

  useEffect(() => {
    const activeGroup = navigation.find((group) =>
      group.items.some((item) =>
        isNavItemActive(item.href, pathname, new URLSearchParams(searchKey)),
      ),
    );

    if (activeGroup) setExpandedGroup(activeGroup.label);
  }, [pathname, searchKey]);

  function showTooltip(event, label) {
    if (!collapsed) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setTooltip({
      label,
      top: Math.min(Math.max(rect.top + rect.height / 2, 24), window.innerHeight - 24),
    });
  }

  return (
    <>
      <Brand collapsed={collapsed} />

      {onNavigate ? (
        <button
          type="button"
          onClick={onNavigate}
          aria-label="Close navigation menu"
          className="fixed right-4 top-4 z-[60] flex size-10 cursor-pointer items-center justify-center rounded-md border border-white/20 bg-[#08452F] text-white transition-colors hover:bg-[#073B2B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A96B] md:hidden"
        >
          <X className="size-5" strokeWidth={2} />
        </button>
      ) : null}

      <nav
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-brand-deep-green px-3 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Admin navigation"
      >
        {navigation.map((group) => {
          const GroupIcon = group.icon;
          const isExpanded = expandedGroup === group.label;
          const groupActive = group.items.some((item) =>
            isNavItemActive(item.href, pathname, searchParams),
          );

          return (
            <div className="mb-1 last:mb-0" key={group.label}>
              <button
                type="button"
                onClick={() => {
                  if (collapsed) {
                    setExpandedGroup(group.label);
                    onExpand?.();
                    return;
                  }

                  setExpandedGroup((current) =>
                    current === group.label ? "" : group.label,
                  );
                }}
                aria-expanded={!collapsed && isExpanded}
                aria-label={group.label}
                onMouseEnter={(event) => showTooltip(event, group.label)}
                onMouseLeave={() => setTooltip(null)}
                onFocus={(event) => showTooltip(event, group.label)}
                onBlur={() => setTooltip(null)}
                className={`group relative flex h-11 w-full cursor-pointer items-center rounded-md border-0 text-left text-[13px] font-semibold tracking-[0.01em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C8A96B] ${collapsed ? "justify-center px-0" : "justify-between px-3"} ${groupActive ? "bg-transparent text-white" : "bg-transparent text-white hover:bg-white/[0.06]"}`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex w-6 shrink-0 items-center justify-center">
                    <GroupIcon
                      className="size-[18px] text-current transition-colors"
                      strokeWidth={1.8}
                    />
                  </span>
                  <span className={`min-w-0 overflow-hidden whitespace-nowrap transition-all duration-200 ${collapsed ? "w-0 opacity-0" : "w-auto opacity-100"}`}>
                    {group.label}
                  </span>
                </span>

                {!collapsed ? (
                  <ChevronDown
                    className={`ml-auto size-4 shrink-0 transition-transform duration-200 ${isExpanded ? "rotate-180" : "rotate-0"}`}
                  />
                ) : null}
              </button>

              {!collapsed ? (
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-in-out ${isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                >
                  <div className="overflow-hidden">
                    <div className="ml-6 border-l border-white/25">
                      {group.items.map((item) => {
                        const active = isNavItemActive(item.href, pathname, searchParams);

                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={onNavigate}
                            aria-current={active ? "page" : undefined}
                            className={`relative -ml-px flex min-h-9 items-center rounded-none border-l-[3px] px-3 py-2 text-[12px] font-semibold tracking-[0.005em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80 ${active ? "border-l-white bg-transparent text-white" : "border-l-transparent bg-transparent text-white/70 hover:border-l-white hover:text-white"}`}
                          >
                            <span className="min-w-0">{item.label}</span>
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

      {collapsed && tooltip ? (
        <div
          role="tooltip"
          className="pointer-events-none fixed z-[100] flex -translate-y-1/2 translate-x-0 scale-100 items-center rounded-md border border-white bg-brand-deep-green px-2 py-1 text-[12px] font-semibold tracking-wide text-white opacity-100 transition-[opacity,transform] duration-150 ease-out"
          style={{ left: 84, top: tooltip.top }}
        >
          <span
            className="absolute -left-[8px] top-1/2 size-0 -translate-y-1/2 border-y-[7px] border-r-[8px] border-y-transparent border-r-white"
            aria-hidden="true"
          />
          <span
            className="absolute -left-[6px] top-1/2 size-0 -translate-y-1/2 border-y-[5px] border-r-[6px] border-y-transparent border-r-brand-deep-green"
            aria-hidden="true"
          />
          {tooltip.label}
        </div>
      ) : null}

      <div className="shrink-0 bg-brand-deep-green p-3">
        <Link
          href="/"
          target="_blank"
          aria-label="View storefront"
          onMouseEnter={(event) => showTooltip(event, "View storefront")}
          onMouseLeave={() => setTooltip(null)}
          onFocus={(event) => showTooltip(event, "View storefront")}
          onBlur={() => setTooltip(null)}
          className={`group relative flex h-11 items-center gap-3 rounded-md px-3 text-[13px] font-semibold text-white/75 transition-colors hover:bg-white/[0.06] hover:text-white ${collapsed ? "justify-center" : ""}`}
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
