"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IndentIncrease, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

function isItemActive(pathname, href) {
  if (!href || /^https?:\/\//i.test(href)) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href.replace(/\/$/, "")}/`);
}

function NavigationLink({ item, active, onNavigate, mobile = false }) {
  const key = item._id?.toString?.() || `${item.href}-${item.sortOrder}`;
  const className = mobile
    ? `flex min-h-12 items-center border-b border-neutral-100 px-4 text-sm font-medium transition-colors hover:bg-[color-mix(in_srgb,var(--store-primary)_84%,black)] hover:text-white ${active ? "bg-[var(--store-primary)] text-white" : "text-neutral-800"}`
    : `relative inline-flex min-h-12 shrink-0 items-center border-b-2 text-[13px] font-medium transition-colors ${active ? "border-[var(--store-accent)] text-[var(--store-accent)]" : "border-transparent text-white hover:border-white/60 hover:text-white/85"}`;

  if (/^https?:\/\//i.test(item.href)) {
    return <a key={key} href={item.href} target={item.openInNewTab ? "_blank" : undefined} rel={item.openInNewTab ? "noreferrer" : undefined} aria-current={active ? "page" : undefined} onClick={onNavigate} className={className}>{item.label}</a>;
  }
  return <Link key={key} href={item.href} aria-current={active ? "page" : undefined} onClick={onNavigate} className={className}>{item.label}</Link>;
}

export default function StorefrontNavigation({ navigationItems = [], mode = "bar", isDrawerOpen: controlledDrawerOpen, onDrawerOpenChange }) {
  const pathname = usePathname();
  const [internalDrawerOpen, setInternalDrawerOpen] = useState(false);
  const isDrawerOpen = controlledDrawerOpen ?? internalDrawerOpen;
  const setIsDrawerOpen = onDrawerOpenChange ?? setInternalDrawerOpen;

  useEffect(() => {
    if (!isDrawerOpen) return undefined;
    function closeOnEscape(event) { if (event.key === "Escape") setIsDrawerOpen(false); }
    document.addEventListener("keydown", closeOnEscape);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [isDrawerOpen, setIsDrawerOpen]);

  if (mode === "toggle") {
    return (
      <>
        <button type="button" aria-label="Open navigation menu" aria-expanded={isDrawerOpen} onClick={() => setIsDrawerOpen(true)} className="grid size-10 shrink-0 place-items-center rounded-lg text-[var(--store-primary)] transition-colors hover:bg-[var(--store-primary)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--store-primary)] lg:hidden">
          <IndentIncrease size={24} />
        </button>
        <AnimatePresence>
          {isDrawerOpen && (
            <motion.div className="fixed inset-0 z-[70] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              <button type="button" aria-label="Close navigation overlay" onClick={() => setIsDrawerOpen(false)} className="absolute inset-0 cursor-default bg-black/45" />
              <motion.aside role="dialog" aria-modal="true" aria-label="Mobile navigation" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "tween", duration: 0.24, ease: "easeOut" }} className="absolute inset-y-0 left-0 flex w-[min(86vw,340px)] flex-col bg-white shadow-none">
                <div className="flex h-[68px] items-center justify-between border-b border-neutral-100 px-5">
                  <Link href="/" onClick={() => setIsDrawerOpen(false)} className="text-lg font-semibold tracking-tight text-[var(--store-primary)]">HajjiCare</Link>
                  <button type="button" aria-label="Close navigation menu" onClick={() => setIsDrawerOpen(false)} className="grid size-9 place-items-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--store-primary)]"><X size={21} /></button>
                </div>
                <nav aria-label="Mobile main navigation" className="min-h-0 flex-1 overflow-y-auto py-2">
                  {navigationItems.map((item) => <NavigationLink key={item._id?.toString?.() || `${item.href}-${item.sortOrder}`} item={item} active={isItemActive(pathname, item.href)} mobile onNavigate={() => setIsDrawerOpen(false)} />)}
                </nav>
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  return (
    <nav aria-label="Main navigation" className="sticky top-0 z-40 hidden bg-[var(--store-primary)] text-white lg:block">
      <div className="store-container">
        <div className="flex min-h-12 items-center gap-6 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:gap-7">
          {navigationItems.map((item) => <NavigationLink key={item._id?.toString?.() || `${item.href}-${item.sortOrder}`} item={item} active={isItemActive(pathname, item.href)} />)}
        </div>
      </div>
    </nav>
  );
}
