"use client";

import {
  Bell,
  ChevronDown,
  Menu,
  PanelLeftClose,
  Search,
  X,
} from "lucide-react";

export default function Topbar({ pageTitle, collapsed, mobileOpen, onToggle }) {
  return (
    <header className={`fixed left-0 right-0 top-0 z-30 flex h-[84px] items-center justify-between border-b border-[#0B5B3B]/10 bg-white/95 px-4 backdrop-blur-xl transition-[left] duration-300 ease-in-out sm:px-6 lg:px-8 ${collapsed ? "md:left-[76px]" : "md:left-[264px]"}`}>
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onToggle}
          aria-label="Toggle admin navigation"
          aria-expanded={!collapsed || mobileOpen}
          aria-controls="admin-desktop-sidebar admin-mobile-sidebar"
          className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#0B5B3B]/15 bg-store-background text-[#0B5B3B] transition-all duration-200 hover:border-[#C8A96B]/70 hover:bg-store-primary/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5B3B] focus-visible:ring-offset-2 active:scale-95"
        >
          <span className="relative flex size-5 items-center justify-center">
            <Menu
              className={`absolute size-5 transition-all duration-200 md:hidden ${mobileOpen ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"}`}
            />
            <X
              className={`absolute size-5 transition-all duration-200 md:hidden ${mobileOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-75 opacity-0"}`}
            />
            <PanelLeftClose
              className={`absolute hidden size-5 transition-transform duration-200 md:block ${collapsed ? "rotate-180" : "rotate-0"}`}
            />
          </span>
        </button>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-store-foreground sm:text-base">
            {pageTitle}
          </p>
          <p className="hidden text-xs text-slate-400 sm:block">HajjiCare Admin</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <label className="hidden h-10 w-52 items-center gap-2 rounded-md border border-store-border bg-store-background/80 px-3 transition-colors duration-200 focus-within:border-[#C8A96B] focus-within:bg-white lg:flex xl:w-64">
          <Search className="size-4 shrink-0 text-slate-400" strokeWidth={1.8} />
          <input
            type="search"
            placeholder="Search anything..."
            className="min-w-0 flex-1 border-0 bg-transparent text-xs text-store-foreground outline-none placeholder:text-slate-400"
            aria-label="Search admin"
          />
          <kbd className="rounded border border-store-border bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
            ⌘ K
          </kbd>
        </label>

        <button
          type="button"
          aria-label="Notifications"
          className="relative flex size-10 cursor-pointer items-center justify-center rounded-md border border-transparent text-[#0B5B3B]/75 transition-colors duration-200 hover:border-[#0B5B3B]/10 hover:bg-store-background hover:text-[#0B5B3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5B3B]"
        >
          <Bell className="size-[19px]" strokeWidth={1.8} />
          <span className="absolute right-[9px] top-[8px] size-1.5 rounded-md bg-[#C8A96B] ring-2 ring-white" />
        </button>

        <div className="ml-1 flex items-center gap-2.5 border-l border-[#0B5B3B]/10 pl-3 sm:ml-2 sm:pl-4">
          <button
            type="button"
            aria-label="Admin profile"
            className="group flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 transition-colors duration-200 hover:bg-store-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5B3B]"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-[#C8A96B]/35 bg-store-primary text-[11px] font-bold tracking-wide text-white">
              AD
            </span>
            <span className="hidden min-w-0 text-left sm:block">
              <span className="block text-xs font-semibold leading-4 text-store-foreground">Admin</span>
              <span className="mt-0.5 block text-[10px] leading-3 text-slate-400">Administrator</span>
            </span>
            <ChevronDown className="hidden size-3.5 text-slate-400 transition-transform duration-200 group-hover:text-[#0B5B3B] sm:block" />
          </button>
        </div>
      </div>
    </header>
  );
}
