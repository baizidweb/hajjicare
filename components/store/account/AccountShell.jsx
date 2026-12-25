"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ShoppingBag,
  X,
} from "lucide-react";
import { logoutAction } from "@/actions/auth/auth-actions";
import AccountNavigation from "@/components/store/account/AccountNavigation";

function getPageTitle(pathname) {
  const pages = [
    ["/account", "Overview"],
    ["/account/orders", "My orders"],
    ["/account/addresses", "Saved addresses"],
    ["/account/wishlist", "Wishlist"],
    ["/account/reviews", "My reviews"],
    ["/account/profile", "Profile"],
  ];

  const match = pages.find(([path]) => path === "/account"
    ? pathname === path
    : pathname === path || pathname.startsWith(path + "/"));

  return match?.[1] || "My account";
}

export default function AccountShell({ children, customer }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const pageTitle = useMemo(() => getPageTitle(pathname), [pathname]);
  const initials = (customer.name || customer.email || "H").trim().slice(0, 1).toUpperCase();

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

  return (
    <div className="min-h-screen bg-store-background text-store-foreground">
      <aside className={"fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-white/10 bg-brand-deep-green text-white transition-[width] duration-300 ease-in-out md:flex " + (collapsed ? "w-[72px]" : "w-[248px]")}>
        <div className={"flex h-[68px] shrink-0 items-center border-b border-white/10 px-4 " + (collapsed ? "justify-center" : "justify-between")}>
          <Link href="/account" aria-label="HajjiCare account home" className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-white/10 text-[#E4C98F]"><ShoppingBag size={18} /></span>
            {!collapsed ? <span className="truncate text-sm font-semibold tracking-tight">HajjiCare</span> : null}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((current) => !current)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={"flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-white/65 transition-colors hover:bg-white/10 hover:text-white " + (collapsed ? "hidden" : "")}
          >
            <PanelLeftClose size={17} />
          </button>
          {collapsed ? (
            <button type="button" onClick={() => setCollapsed(false)} aria-label="Expand sidebar" className="absolute right-[-13px] top-[18px] flex size-7 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-brand-deep-green text-white/80 hover:text-white">
              <PanelLeftOpen size={14} />
            </button>
          ) : null}
        </div>

        {!collapsed ? (
          <div className="border-b border-white/10 px-4 py-4">
            <p className="truncate text-xs font-semibold text-white">{customer.name || "HajjiCare customer"}</p>
            <p className="mt-1 truncate text-[10px] text-white/50">{customer.email}</p>
          </div>
        ) : (
          <div className="flex justify-center border-b border-white/10 py-4">
            <span title={customer.name || customer.email} className="flex size-9 items-center justify-center rounded-full bg-[#C8A96B]/20 text-xs font-bold text-[#E8D4A8]">{initials}</span>
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
          {!collapsed ? <p className="mb-2 px-3 text-[9px] font-bold uppercase tracking-[0.16em] text-white/40">Account</p> : null}
          <AccountNavigation collapsed={collapsed} />
        </div>

        <div className="border-t border-white/10 p-3">
          <Link href="/shop" title="Continue shopping" className={"mb-1 flex min-h-10 items-center gap-3 rounded-md px-3 text-xs font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white " + (collapsed ? "justify-center px-1" : "")}>
            <ArrowUpRight size={17} />{!collapsed ? "Continue shopping" : null}
          </Link>
          <form action={logoutAction}>
            <button title="Sign out" className={"flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-xs font-medium text-white/60 transition-colors hover:bg-white/10 hover:text-white " + (collapsed ? "justify-center px-1" : "")}>
              <X size={17} />{!collapsed ? "Sign out" : null}
            </button>
          </form>
        </div>
      </aside>

      <div className={"fixed inset-0 z-40 bg-slate-950/45 transition-opacity duration-300 md:hidden " + (mobileOpen ? "visible opacity-100" : "invisible opacity-0")} onClick={() => setMobileOpen(false)} aria-hidden="true" />
      <aside className={"fixed inset-y-0 left-0 z-50 flex w-[min(86vw,292px)] flex-col bg-brand-deep-green text-white transition-transform duration-300 ease-out md:hidden " + (mobileOpen ? "translate-x-0" : "-translate-x-full")} id="customer-account-navigation" aria-label="Customer account navigation" aria-hidden={!mobileOpen}>
        <div className="flex h-[68px] items-center justify-between border-b border-white/10 px-4">
          <Link href="/account" className="flex items-center gap-2.5 text-sm font-semibold"><span className="flex size-9 items-center justify-center rounded-md bg-white/10 text-[#E4C98F]"><ShoppingBag size={18} /></span>HajjiCare</Link>
          <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close navigation" className="flex size-9 cursor-pointer items-center justify-center rounded-md text-white/70 hover:bg-white/10 hover:text-white"><X size={19} /></button>
        </div>
        <div className="border-b border-white/10 px-4 py-4">
          <p className="truncate text-xs font-semibold">{customer.name || "HajjiCare customer"}</p>
          <p className="mt-1 truncate text-[10px] text-white/50">{customer.email}</p>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
          <p className="mb-2 px-3 text-[9px] font-bold uppercase tracking-[0.16em] text-white/40">Account</p>
          <AccountNavigation onNavigate={() => setMobileOpen(false)} />
        </div>
        <div className="border-t border-white/10 p-3">
          <Link href="/shop" className="flex min-h-10 items-center gap-3 rounded-md px-3 text-xs font-medium text-white/70 hover:bg-white/10"><ArrowUpRight size={17} />Continue shopping</Link>
          <form action={logoutAction}><button className="flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-xs font-medium text-white/60 hover:bg-white/10"><X size={17} />Sign out</button></form>
        </div>
      </aside>

      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open account navigation"
        aria-expanded={mobileOpen}
        aria-controls="customer-account-navigation"
        className="fixed left-4 top-4 z-30 flex size-10 cursor-pointer items-center justify-center rounded-md border border-white/20 bg-[#082F23]/80 text-white backdrop-blur-sm transition-colors hover:bg-[#082F23] md:hidden"
      >
        <Menu size={19} />
      </button>

      <div className={"min-h-screen min-w-0 transition-[margin] duration-300 ease-in-out " + (collapsed ? "md:ml-[72px]" : "md:ml-[248px]")}>
        <main className="min-h-screen">
          <div className="sr-only" aria-live="polite">{pageTitle}</div>
          {children}
        </main>
      </div>
    </div>
  );
}
