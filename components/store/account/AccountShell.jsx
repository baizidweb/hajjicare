"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, ShoppingBag, X } from "lucide-react";
import { logoutAction } from "@/actions/auth/auth-actions";
import AccountNavigation from "@/components/store/account/AccountNavigation";

export default function AccountShell({ children, customer }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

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

  function CustomerHeader() {
    return (
      <div className="flex min-h-[88px] flex-col justify-center rounded-t-lg rounded-b-none bg-[#303030] px-5 py-4 text-white sm:px-6">
        <p className="truncate text-sm font-semibold">{customer.name || "HajjiCare customer"}</p>
        <p className="mt-1 truncate text-[10px] text-white/75">{customer.email}</p>
        {customer.phone ? <p className="mt-0.5 truncate text-[10px] text-white/75">{customer.phone}</p> : null}
      </div>
    );
  }

  function SidebarLinks() {
    return (
      <>
        <div className="min-h-0 flex-1 bg-white px-2.5 py-2.5">
          <AccountNavigation onNavigate={() => setMobileOpen(false)} />
        </div>
        <div className="bg-white px-2.5 pb-3">
          <Link href="/shop" onClick={() => setMobileOpen(false)} className="mb-1 flex min-h-9 items-center gap-2.5 rounded-md px-3 text-[11px] font-medium text-store-muted transition-colors hover:bg-store-background hover:text-store-primary">
            <ShoppingBag size={15} /> Continue shopping
          </Link>
          <form action={logoutAction}>
            <button className="flex min-h-9 w-full cursor-pointer items-center justify-center gap-2.5 rounded-md bg-[#303030] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-[#1F1F1F]">
              <X size={14} /> Sign out
            </button>
          </form>
        </div>
      </>
    );
  }

  return (
    <div className="w-full min-w-0 bg-store-background text-store-foreground">
      <div className="store-container py-5 sm:py-6">
        <section className="relative isolate flex min-h-[180px] items-center justify-end overflow-hidden rounded-lg bg-gradient-to-br from-[#082F23] via-[#0B5B3B] to-[#16734D] px-5 py-8 sm:min-h-[200px] sm:px-8">
          <div aria-hidden="true" className="pointer-events-none absolute -left-8 -top-16 size-48 rounded-full border border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute left-8 -top-8 size-32 rounded-full border border-white/[0.08]" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:18px_18px] opacity-30" />
          <div className="relative flex flex-wrap justify-end gap-2">
            <Link href="/account/orders" className="inline-flex h-9 items-center gap-2 rounded-md bg-white px-3.5 text-xs font-semibold text-[#0B5B3B] transition-colors hover:bg-white/90">View orders <ArrowRight size={14} /></Link>
            <Link href="/shop" className="inline-flex h-9 items-center gap-2 rounded-md border border-white/25 bg-white/10 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/20">Explore shop <ShoppingBag size={14} /></Link>
          </div>
        </section>

        <div className="mt-4 grid w-full min-w-0 grid-cols-1 items-start gap-4 pb-8 md:-mt-20 md:grid-cols-[260px_minmax(0,1fr)] md:gap-4">
          <div className="hidden min-w-0 pl-10 md:block">
            <aside className="relative z-10 w-full min-w-0 overflow-hidden rounded-lg border border-store-border bg-white md:sticky md:top-24 md:flex md:flex-col md:self-start">
              <CustomerHeader />
              <SidebarLinks />
            </aside>
          </div>

          <main className="w-full min-w-0 md:pt-24">
            <div className="mb-3 flex items-center justify-between md:hidden">
              <button type="button" onClick={() => setMobileOpen(true)} aria-expanded={mobileOpen} aria-controls="mobile-account-sidebar" className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-store-border bg-white px-3 text-xs font-semibold text-store-foreground hover:border-store-primary hover:text-store-primary">
                <Menu size={16} /> Account menu
              </button>
              <Link href="/shop" className="text-xs font-semibold text-store-primary hover:underline">Continue shopping</Link>
            </div>
            {children}
          </main>
        </div>
      </div>

      <div className={"fixed inset-0 z-[90] bg-black/40 transition-opacity duration-200 md:hidden " + (mobileOpen ? "visible opacity-100" : "invisible opacity-0")} onClick={() => setMobileOpen(false)} aria-hidden="true" />
      <aside id="mobile-account-sidebar" aria-label="Customer account menu" aria-hidden={!mobileOpen} className={"fixed inset-y-0 left-0 z-[95] flex w-[min(84vw,300px)] flex-col overflow-y-auto border-r border-store-border bg-white transition-transform duration-300 md:hidden " + (mobileOpen ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex min-h-11 items-center justify-between border-b border-store-border px-3">
          <span className="text-xs font-semibold text-store-foreground">My account</span>
          <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close account menu" className="flex size-8 cursor-pointer items-center justify-center rounded-md text-store-muted hover:bg-store-background"><X size={17} /></button>
        </div>
        <CustomerHeader />
        <SidebarLinks />
      </aside>
    </div>
  );
}
