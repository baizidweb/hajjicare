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
      <div className="flex min-h-24 flex-col justify-center bg-deep-green px-5 py-4 text-inverse sm:px-6">
        <p className="truncate text-body font-semibold">{customer.name || "HajjiCare customer"}</p>
        <p className="mt-1 truncate text-small text-inverse/80">{customer.email}</p>
        {customer.phone ? <p className="mt-1 truncate text-small text-inverse/80">{customer.phone}</p> : null}
      </div>
    );
  }

  function SidebarLinks() {
    return (
      <>
        <div className="min-h-0 flex-1 bg-surface px-3 py-3">
          <AccountNavigation onNavigate={() => setMobileOpen(false)} />
        </div>
        <div className="bg-surface px-3 pb-4">
          <Link
            href="/shop"
            onClick={() => setMobileOpen(false)}
            className="mb-2 flex min-h-10 items-center gap-3 rounded-md px-3 text-small font-medium text-muted transition-colors hover:bg-background hover:text-primary"
          >
            <ShoppingBag size={17} /> Continue shopping
          </Link>
          <form action={logoutAction}>
            <button className="flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-deep-green px-3 text-small font-semibold text-inverse transition-colors hover:bg-primary">
              <X size={16} /> Sign out
            </button>
          </form>
        </div>
      </>
    );
  }

  return (
    <div className="w-full min-w-0 bg-background text-foreground">
      <div className="store-container py-5 sm:py-7">
        <section className="relative flex min-h-40 items-center justify-end overflow-hidden rounded-md bg-deep-green px-5 py-7 sm:min-h-48 sm:px-8">
          <div aria-hidden="true" className="pointer-events-none absolute -left-10 -top-16 size-48 rounded-full border border-inverse/15" />
          <div aria-hidden="true" className="pointer-events-none absolute left-10 -top-8 size-32 rounded-full border border-inverse/10" />
          <div className="relative flex flex-wrap justify-end gap-3">
            <Link
              href="/account/orders"
              className="inline-flex min-h-11 items-center gap-2 rounded-md bg-surface px-4 text-small font-semibold text-primary transition-colors hover:bg-background"
            >
              View orders <ArrowRight size={16} />
            </Link>
            <Link
              href="/shop"
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-inverse/30 bg-inverse/10 px-4 text-small font-semibold text-inverse transition-colors hover:bg-inverse/20"
            >
              Explore shop <ShoppingBag size={16} />
            </Link>
          </div>
        </section>

        <div className="mt-4 grid min-w-0 grid-cols-1 items-start gap-4 pb-8 md:grid-cols-3 md:gap-5">
          <aside className="hidden min-w-0 overflow-hidden rounded-md border border-border bg-surface md:sticky md:top-24 md:col-span-1 md:flex md:flex-col">
            <CustomerHeader />
            <SidebarLinks />
          </aside>

          <main className="w-full min-w-0 md:col-span-2">
            <div className="mb-4 flex items-center justify-between gap-3 md:hidden">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-expanded={mobileOpen}
                aria-controls="mobile-account-sidebar"
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-3 text-small font-semibold text-foreground hover:border-primary hover:text-primary"
              >
                <Menu size={17} /> Account menu
              </button>
              <Link href="/shop" className="text-small font-semibold text-primary hover:underline">Continue shopping</Link>
            </div>
            {children}
          </main>
        </div>
      </div>

      <div
        className={["fixed inset-0 z-50 bg-foreground/40 transition-opacity duration-200 md:hidden", mobileOpen ? "visible opacity-100" : "invisible opacity-0"].join(" ")}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />
      <aside
        id="mobile-account-sidebar"
        aria-label="Customer account menu"
        aria-hidden={!mobileOpen}
        className={["fixed inset-y-0 left-0 z-50 flex w-11/12 max-w-xs flex-col overflow-y-auto border-r border-border bg-surface transition-transform duration-300 md:hidden", mobileOpen ? "translate-x-0" : "-translate-x-full"].join(" ")}
      >
        <div className="flex min-h-12 items-center justify-between border-b border-border px-4">
          <span className="text-small font-semibold text-foreground">My account</span>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close account menu"
            className="flex size-9 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-background"
          >
            <X size={18} />
          </button>
        </div>
        <CustomerHeader />
        <SidebarLinks />
      </aside>
    </div>
  );
}
