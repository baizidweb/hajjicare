"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, PanelLeftClose, PanelLeftOpen, ShoppingBag, X } from "lucide-react";
import { logoutAction } from "@/actions/auth/auth-actions";
import AccountNavigation from "@/components/store/account/AccountNavigation";

export default function AccountShell({ children, customer }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const initials = (customer.name || customer.email || "H").trim().slice(0, 1).toUpperCase();

  useEffect(() => setMobileOpen(false), [pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") setMobileOpen(false);
    }
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  function SidebarContent({ mobile = false }) {
    return (
      <>
        <div className={"flex min-h-[88px] flex-col justify-center bg-[#303030] px-4 py-4 text-white " + (collapsed && !mobile ? "items-center px-2" : "")}>
          {collapsed && !mobile ? (
            <span title={customer.name || customer.email} className="flex size-9 items-center justify-center rounded-full bg-white/15 text-sm font-bold text-white">{initials}</span>
          ) : (
            <>
              <p className="truncate text-sm font-semibold">{customer.name || "HajjiCare customer"}</p>
              <p className="mt-1 truncate text-[10px] text-white/75">{customer.email}</p>
              {customer.phone ? <p className="mt-0.5 truncate text-[10px] text-white/75">{customer.phone}</p> : null}
            </>
          )}
        </div>
        <div className="min-h-0 flex-1 bg-white px-2.5 py-2.5">
          <AccountNavigation collapsed={collapsed && !mobile} onNavigate={() => setMobileOpen(false)} />
        </div>
        <div className="bg-white px-2.5 pb-3">
          <Link href="/shop" onClick={() => setMobileOpen(false)} title="Continue shopping" className={"mb-1 flex min-h-9 items-center gap-2.5 rounded-md px-3 text-[11px] font-medium text-store-muted transition-colors hover:bg-store-background hover:text-store-primary " + (collapsed && !mobile ? "justify-center px-1" : "")}>
            <ShoppingBag size={15} />{!collapsed || mobile ? "Continue shopping" : null}
          </Link>
          <form action={logoutAction}>
            <button title="Sign out" className={"flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-md bg-[#303030] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-[#1F1F1F] " + (collapsed && !mobile ? "justify-center px-1" : "justify-center")}>
              <X size={14} />{!collapsed || mobile ? "Sign out" : null}
            </button>
          </form>
        </div>
      </>
    );
  }

  return (
    <div className="bg-store-background text-store-foreground">
      <div className="relative mx-auto w-full max-w-[1120px] px-4 sm:px-6 lg:px-5">
        <div aria-hidden="true" className="relative h-[138px] overflow-hidden rounded-b-lg bg-gradient-to-r from-[#35C6E8] via-[#596BFA] to-[#9637E8] sm:h-[150px]">
          <div className="absolute inset-0 opacity-25 [background-image:linear-gradient(135deg,transparent_0%,rgba(255,255,255,0.5)_24%,transparent_24.3%,transparent_43%,rgba(255,255,255,0.22)_43.3%,transparent_43.6%)]" />
          <div className="absolute -right-8 -top-20 h-64 w-16 rotate-45 rounded-full bg-fuchsia-400/50 sm:right-20 sm:h-80 sm:w-20" />
          <div className="absolute -bottom-32 right-[15%] size-52 rotate-45 rounded-[2.5rem] border-[22px] border-white/10 sm:size-64" />
          <div className="absolute -left-20 -top-28 size-64 rotate-45 rounded-[2.5rem] border-[22px] border-white/10" />
        </div>

        <div className={"relative grid grid-cols-1 items-start gap-4 pb-10 md:gap-3 " + (collapsed ? "md:grid-cols-[72px_minmax(0,1fr)]" : "md:grid-cols-[190px_minmax(0,1fr)]")}>
          <aside className="relative z-10 hidden min-w-0 overflow-hidden rounded-lg border border-store-border bg-white md:flex md:flex-col -mt-[76px]">
            <div className="flex min-h-9 items-center justify-end border-b border-store-border px-2">
              <button type="button" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand account sidebar" : "Collapse account sidebar"} className="flex size-7 cursor-pointer items-center justify-center rounded-md text-store-muted transition-colors hover:bg-store-background hover:text-store-primary">
                {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
              </button>
            </div>
            <SidebarContent />
          </aside>

          <div className="min-w-0 pt-4 md:pt-4">
            <div className="mb-3 flex items-center justify-between md:hidden">
              <button type="button" onClick={() => setMobileOpen(true)} aria-expanded={mobileOpen} aria-controls="mobile-account-sidebar" className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-store-border bg-white px-3 text-xs font-semibold text-store-foreground hover:border-store-primary hover:text-store-primary">
                <Menu size={16} /> Account menu
              </button>
              <Link href="/shop" className="text-xs font-semibold text-store-primary hover:underline">Continue shopping</Link>
            </div>
            {children}
          </div>
        </div>
      </div>

      <div className={"fixed inset-0 z-[90] bg-black/40 transition-opacity duration-200 md:hidden " + (mobileOpen ? "visible opacity-100" : "invisible opacity-0")} onClick={() => setMobileOpen(false)} aria-hidden="true" />
      <aside id="mobile-account-sidebar" aria-label="Customer account menu" aria-hidden={!mobileOpen} className={"fixed inset-y-0 left-0 z-[95] flex w-[min(84vw,300px)] flex-col overflow-y-auto border-r border-store-border bg-white transition-transform duration-300 md:hidden " + (mobileOpen ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex min-h-11 items-center justify-between border-b border-store-border px-3">
          <span className="text-xs font-semibold text-store-foreground">My account</span>
          <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close account menu" className="flex size-8 cursor-pointer items-center justify-center rounded-md text-store-muted hover:bg-store-background"><X size={17} /></button>
        </div>
        <SidebarContent mobile />
      </aside>
    </div>
  );
}
