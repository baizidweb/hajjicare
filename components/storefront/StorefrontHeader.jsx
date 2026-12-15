"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import StorefrontHeaderActions from "@/components/storefront/StorefrontHeaderActions";
import StorefrontNavigation from "@/components/storefront/StorefrontNavigation";

export default function StorefrontHeader({ navigationItems = [] }) {
  const [isNavigationOpen, setIsNavigationOpen] = useState(false);

  return (
    <>
    <header className="relative z-50 bg-white">
      <div className="store-container grid grid-cols-1 items-center gap-x-4 gap-y-3 py-3 sm:py-4 lg:grid-cols-[minmax(0,1fr)_minmax(260px,560px)_minmax(0,1fr)] lg:gap-x-7">
        <div className="flex min-w-0 items-center gap-2.5 lg:justify-self-start">
          <StorefrontNavigation navigationItems={navigationItems} mode="toggle" isDrawerOpen={isNavigationOpen} onDrawerOpenChange={setIsNavigationOpen} />
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="HajjiCare home">
            <span className="grid size-10 place-items-center rounded-lg bg-[var(--store-primary)] text-lg font-semibold text-white sm:size-11">H</span>
            <span className="text-xl font-semibold tracking-tight text-[var(--store-primary)] sm:text-2xl">HajjiCare</span>
          </Link>
        </div>

        <form action="/search" className={`${isNavigationOpen ? "hidden" : "flex"} order-2 col-span-1 w-full lg:order-none lg:col-span-1 lg:row-start-1 lg:flex lg:justify-self-center`}>
          <label className="flex h-11 w-full items-center rounded-lg border border-neutral-300 bg-white transition-colors focus-within:border-[var(--store-primary)] focus-within:ring-2 focus-within:ring-[var(--store-primary)]/10">
            <Search size={19} className="ml-4 shrink-0 text-neutral-400" />
            <input type="search" name="q" placeholder="Search Hajj & Umrah essentials..." aria-label="Search products" className="h-full min-w-0 flex-1 rounded-lg border-0 bg-transparent px-3 text-sm text-neutral-800 outline-none placeholder:text-neutral-400 focus:ring-0" />
          </label>
        </form>

        <div className="order-3 w-full min-w-0 justify-self-end lg:order-none lg:col-start-3 lg:row-start-1">
          <StorefrontHeaderActions />
        </div>
      </div>

    </header>
    <StorefrontNavigation navigationItems={navigationItems} mode="bar" />
    </>
  );
}
