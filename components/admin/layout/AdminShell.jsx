"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar, {
  getPath,
  navigation,
} from "@/components/admin/layout/Sidebar";
import Topbar from "@/components/admin/layout/Topbar";
import Breadcrumb from "@/components/admin/Breadcrumb";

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

  useEffect(() => {
    function handleSidebarShortcut(event) {
      const target = event.target;
      const isTyping =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "b" &&
        !isTyping
      ) {
        event.preventDefault();

        if (window.matchMedia("(min-width: 768px)").matches) {
          setCollapsed((current) => !current);
        } else {
          setMobileOpen((current) => !current);
        }
      }
    }

    window.addEventListener("keydown", handleSidebarShortcut);
    return () => window.removeEventListener("keydown", handleSidebarShortcut);
  }, []);

  function handleSidebarToggle() {
    if (window.matchMedia("(min-width: 768px)").matches) {
      setCollapsed((current) => !current);
      return;
    }

    setMobileOpen((current) => !current);
  }

  return (
    <div className="min-h-screen bg-store-background text-store-foreground">
      <Topbar
        pageTitle={pageTitle}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggle={handleSidebarToggle}
      />

      <aside
        id="admin-desktop-sidebar"
        className={`fixed inset-y-0 left-0 z-20 hidden flex-col bg-brand-deep-green pt-[84px] text-white transition-[width] duration-300 ease-in-out md:flex ${collapsed ? "w-[76px]" : "w-[264px]"}`}
        aria-label="Admin navigation"
      >
        <Sidebar
          collapsed={collapsed}
          onExpand={() => setCollapsed(false)}
        />
      </aside>

      <div
        className={`fixed inset-0 z-40 bg-slate-950/45 transition-opacity duration-300 md:hidden ${mobileOpen ? "visible opacity-100" : "invisible opacity-0"}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="admin-mobile-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(86vw,300px)] flex-col bg-brand-deep-green text-white transition-transform duration-300 ease-out md:hidden ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
        aria-label="Admin navigation"
        aria-hidden={!mobileOpen}
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <Sidebar collapsed={false} onNavigate={() => setMobileOpen(false)} />
        </div>
      </aside>

      <div
        className={`min-h-screen min-w-0 pt-[84px] transition-[margin] duration-300 ease-in-out ${collapsed ? "md:ml-[76px]" : "md:ml-[264px]"}`}
      >
        <main className="admin-content min-h-[calc(100vh-84px)] bg-store-background px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <Breadcrumb navigation={navigation} />
          {children}
        </main>
      </div>
    </div>
  );
}
