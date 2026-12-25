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

  function toggleSidebar() {
    if (window.matchMedia("(min-width: 768px)").matches) {
      setCollapsed((current) => !current);
      return;
    }
    setMobileOpen((current) => !current);
  }

  return (
    <div className="min-h-screen bg-store-background text-store-foreground">
      <aside className={"fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-white/10 bg-brand-deep-green text-white transition-[width] duration-300 ease-in-out md:flex " + (collapsed ? "w-[76px]" : "w-[264px]")}>
        <div className="flex h-[68px] items-center justify-between border-b border-white/10 px-4">
          <Link href="/account" className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-white/10 text-[#E4C98F]"><ShoppingBag size={18} /></span>
            {!collapsed ? <span className="truncate text-sm font-semibold tracking-tight">HajjiCare <span className="font-normal text-white/55">Account</span></span> : null}
          </Link>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
          <div className={"mb-5 flex items-center gap-3 rounded-md bg-white/[0.07] p-3 " + (collapsed ? "justify-center px-1" : "")}>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#C8A96B]/20 text-xs font-bold text-[#E8D4A8]">{initials}</span>
            {!collapsed ? <div className="min-w-0"><p className="truncate text-xs font-semibold text-white">{customer.name || "HajjiCare customer"}</p><p className="mt-1 truncate text-[10px] text-white/55">{customer.email}</p></div> : null}
          </div>
          {!collapsed ? <p className="mb-2 px-3 text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">Account menu</p> : null}
          <AccountNavigation collapsed={collapsed} />
        </div>
        <div className="border-t border-white/10 p-3">
          <Link href="/shop" className={"mb-2 flex min-h-10 items-center gap-3 rounded-md px-3 text-xs font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white " + (collapsed ? "justify-center px-1" : "")} title="Continue shopping">
            <ArrowUpRight size={17} />{!collapsed ? "Continue shopping" : null}
          </Link>
          <form action={logoutAction}>
            <button title="Sign out" className={"flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-xs font-medium text-white/65 transition-colors hover:bg-white/10 hover:text-white " + (collapsed ? "justify-center px-1" : "")}>
              <X size={17} />{!collapsed ? "Sign out" : null}
            </button>
          </form>
        </div>
      </aside>

      <div className={"fixed inset-0 z-40 bg-slate-950/45 transition-opacity duration-300 md:hidden " + (mobileOpen ? "visible opacity-100" : "invisible opacity-0")} onClick={() => setMobileOpen(false)} aria-hidden="true" />
      <aside className={"fixed inset-y-0 left-0 z-50 flex w-[min(86vw,300px)] flex-col bg-brand-deep-green text-white transition-transform duration-300 ease-out md:hidden " + (mobileOpen ? "translate-x-0" : "-translate-x-full")} id="customer-account-navigation" aria-label="Customer account navigation" aria-hidden={!mobileOpen}>
        <div className="flex h-[68px] items-center justify-between border-b border-white/10 px-4">
          <Link href="/account" className="flex items-center gap-2.5 text-sm font-semibold"><span className="flex size-9 items-center justify-center rounded-md bg-white/10 text-[#E4C98F]"><ShoppingBag size={18} /></span>HajjiCare Account</Link>
          <button onClick={() => setMobileOpen(false)} aria-label="Close navigation" className="flex size-9 cursor-pointer items-center justify-center rounded-md text-white/70 hover:bg-white/10 hover:text-white"><X size={19} /></button>
        </div>
        <div className="border-b border-white/10 p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-[#C8A96B]/20 text-xs font-bold text-[#E8D4A8]">{initials}</span>
            <div className="min-w-0"><p className="truncate text-xs font-semibold">{customer.name || "HajjiCare customer"}</p><p className="mt-1 truncate text-[10px] text-white/55">{customer.email}</p></div>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4"><p className="mb-2 px-3 text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">Account menu</p><AccountNavigation onNavigate={() => setMobileOpen(false)} /></div>
        <div className="border-t border-white/10 p-3">
          <Link href="/shop" className="flex min-h-10 items-center gap-3 rounded-md px-3 text-xs font-medium text-white/75 hover:bg-white/10"><ArrowUpRight size={17} />Continue shopping</Link>
          <form action={logoutAction}><button className="flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-xs font-medium text-white/65 hover:bg-white/10"><X size={17} />Sign out</button></form>
        </div>
      </aside>

      <div className={"min-h-screen min-w-0 transition-[margin] duration-300 ease-in-out " + (collapsed ? "md:ml-[76px]" : "md:ml-[264px]")}>
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-store-border bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button onClick={toggleSidebar} aria-label="Toggle account navigation" aria-expanded={mobileOpen} aria-controls="customer-account-navigation" className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-store-border text-store-text-secondary transition-colors hover:border-store-primary/40 hover:text-store-primary">
              <span className="hidden md:block">{collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</span>
              <span className="md:hidden">{mobileOpen ? <X size={18} /> : <Menu size={18} />}</span>
            </button>
            <div className="min-w-0"><p className="truncate text-sm font-semibold text-store-foreground">{pageTitle}</p><p className="hidden text-[10px] text-store-muted sm:block">Manage your HajjiCare account</p></div>
          </div>
          <Link href="/shop" className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-store-border px-3 text-[11px] font-semibold text-store-text-secondary transition-colors hover:border-store-primary/40 hover:text-store-primary">Shop <ArrowUpRight size={14} /></Link>
        </header>
        <main className="min-h-[calc(100vh-68px)] px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
