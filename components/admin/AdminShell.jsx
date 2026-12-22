"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, Menu, PanelLeftClose, Search, X } from "lucide-react";
import Sidebar from "@/components/admin/Sidebar";
import {
  Bell,
  Menu,
  PanelLeftClose,
  Search,
  X,
} from "lucide-react";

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
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col bg-[#063F2C] text-white transition-[width] duration-300 ease-in-out md:flex ${collapsed ? "w-[76px]" : "w-[264px]"}`}
      >
        <Sidebar collapsed={collapsed} />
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
          <Sidebar collapsed={false} onNavigate={() => setMobileOpen(false)} />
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
            <label className="hidden h-10 w-56 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 transition-colors focus-within:border-[#C8A96B] focus-within:bg-white lg:flex">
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
