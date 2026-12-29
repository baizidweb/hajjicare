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
    <header className={`fixed left-0 right-0 top-0 z-30 flex h-[84px] items-center justify-between border-b border-border-muted bg-surface/95 px-4 backdrop-blur-xl transition-[left] duration-300 ease-in-out sm:px-6 lg:px-8 ${collapsed ? "md:left-[76px]" : "md:left-[264px]"}`}>
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onToggle}
          aria-label="Toggle admin navigation"
          aria-expanded={!collapsed || mobileOpen}
          aria-controls="admin-desktop-sidebar admin-mobile-sidebar"
          className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-primary transition-all duration-200 hover:border-accent/70 hover:bg-primary/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-95"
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
          <p className="truncate text-sm font-semibold text-foreground sm:text-base">
            {pageTitle}
          </p>
          <p className="hidden text-small text-muted sm:block">HajjiCare Admin</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <label className="hidden h-10 w-52 items-center gap-2 rounded-md border border-border bg-background/80 px-3 transition-colors duration-200 focus-within:border-accent focus-within:bg-surface lg:flex xl:w-64">
          <Search className="size-4 shrink-0 text-muted" strokeWidth={1.8} />
          <input
            type="search"
            placeholder="Search anything..."
            className="min-w-0 flex-1 border-0 bg-transparent text-small text-foreground outline-none placeholder:text-muted"
            aria-label="Search admin"
          />
          <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 text-small font-medium text-muted">
            ⌘ K
          </kbd>
        </label>

        <button
          type="button"
          aria-label="Notifications"
          className="relative flex size-10 cursor-pointer items-center justify-center rounded-md border border-transparent text-primary/75 transition-colors duration-200 hover:border-border-muted hover:bg-background hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Bell className="size-[19px]" strokeWidth={1.8} />
          <span className="absolute right-[9px] top-[8px] size-1.5 rounded-md bg-accent ring-2 ring-white" />
        </button>

        <div className="ml-1 flex items-center gap-2.5 border-l border-border-muted pl-3 sm:ml-2 sm:pl-4">
          <button
            type="button"
            aria-label="Admin profile"
            className="group flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 transition-colors duration-200 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-accent/35 bg-primary text-small font-bold tracking-wide text-inverse">
              AD
            </span>
            <span className="hidden min-w-0 text-left sm:block">
              <span className="block text-small font-semibold leading-4 text-foreground">Admin</span>
              <span className="mt-0.5 block text-small leading-3 text-muted">Administrator</span>
            </span>
            <ChevronDown className="hidden size-3.5 text-muted transition-transform duration-200 group-hover:text-primary sm:block" />
          </button>
        </div>
      </div>
    </header>
  );
}
