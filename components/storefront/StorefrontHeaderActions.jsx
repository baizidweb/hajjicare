"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import {
  Heart,
  List,
  PackageSearch,
  Phone,
  ShoppingCart,
  UserRound,
} from "lucide-react";
import CartDrawer from "@/components/storefront/CartDrawer";

const actionClass = "flex min-w-[48px] flex-col items-center justify-center gap-1.5 rounded-lg px-1.5 py-1.5 text-neutral-700 transition-colors hover:text-[var(--store-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--store-primary)] sm:min-w-[58px] sm:px-2";
const iconClass = "size-[21px] sm:size-[23px]";
const labelClass = "whitespace-nowrap text-[10px] font-medium leading-none sm:text-xs";

function HeaderAction({ href, icon: Icon, label }) {
  return <Link href={href} className={actionClass}><Icon className={iconClass} aria-hidden="true" /><span className={labelClass}>{label}</span></Link>;
}

function TextAlignJustifyEndMark({ className = "size-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M4 5h16M8 9h12M4 13h16M8 17h12M4 21h16" />
    </svg>
  );
}

function WhatsAppMark({ className = "size-[19px]" }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className} fill="currentColor">
      <path d="M16.02 3.2A12.66 12.66 0 0 0 5.1 22.27L3.4 28.5l6.38-1.67A12.65 12.65 0 1 0 16.02 3.2Zm0 22.98c-1.98 0-3.92-.53-5.62-1.54l-.4-.24-3.78.99 1.01-3.68-.26-.42a10.28 10.28 0 1 1 9.05 4.89Zm5.65-7.7c-.31-.16-1.83-.9-2.11-1-.28-.1-.49-.16-.69.16-.21.31-.8 1-.98 1.2-.18.21-.36.23-.67.08-.31-.16-1.31-.48-2.5-1.53-.92-.82-1.54-1.83-1.72-2.14-.18-.31-.02-.48.14-.63.14-.14.31-.36.46-.54.15-.18.2-.31.31-.52.1-.2.05-.39-.03-.54-.08-.16-.69-1.67-.95-2.29-.25-.6-.5-.52-.69-.53h-.59c-.2 0-.54.08-.82.39-.28.31-1.08 1.05-1.08 2.56s1.1 2.97 1.26 3.18c.15.2 2.17 3.31 5.26 4.64.73.32 1.3.51 1.74.65.73.23 1.4.2 1.93.12.59-.09 1.83-.75 2.09-1.47.26-.72.26-1.33.18-1.46-.08-.13-.28-.2-.59-.36Z" />
    </svg>
  );
}

export default function StorefrontHeaderActions() {
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const moreRef = useRef(null);
  const closeTimerRef = useRef(null);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const supportPhone = process.env.NEXT_PUBLIC_SUPPORT_PHONE;
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const callHref = supportPhone ? `tel:${supportPhone}` : "/page/contact";
  const whatsappHref = whatsappNumber ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}` : "/page/contact#whatsapp";

  useEffect(() => {
    function openCartFromStoreEvent() {
      setIsCartOpen(true);
    }
    window.addEventListener("hajjicare:cart-open", openCartFromStoreEvent);
    function handlePointerDown(event) {
      if (moreRef.current && !moreRef.current.contains(event.target)) setIsMoreOpen(false);
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") setIsMoreOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("hajjicare:cart-open", openCartFromStoreEvent);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  function openMore() {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setIsMoreOpen(true);
  }
  function scheduleClose() {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setIsMoreOpen(false), 120);
  }
  const menuItemClass = "flex items-center gap-3 px-3 py-2.5 text-sm text-neutral-700 transition-colors hover:text-[var(--store-primary)] focus-visible:text-[var(--store-primary)] focus-visible:outline-none";

  return (
    <>
      <div className="flex w-full shrink-0 items-center justify-end gap-0.5 sm:gap-1">
        <HeaderAction href="/track/order" icon={PackageSearch} label="Track order" />
        <HeaderAction href="/login" icon={UserRound} label="Sign in" />
        <HeaderAction href="/wishlist" icon={Heart} label="Wishlist" />
        <button type="button" onClick={() => setIsCartOpen(true)} aria-label="Open shopping cart" aria-haspopup="dialog" className={actionClass}>
          <ShoppingCart className={iconClass} aria-hidden="true" /><span className={labelClass}>Cart</span>
        </button>

        <div ref={moreRef} className="relative" onMouseEnter={openMore} onMouseLeave={scheduleClose}>
          <button type="button" className={actionClass} aria-label="More links" aria-haspopup="menu" aria-expanded={isMoreOpen} onClick={() => setIsMoreOpen((open) => !open)}>
            <TextAlignJustifyEndMark className={iconClass} /><span className={labelClass}>More</span>
          </button>
          <AnimatePresence>
            {isMoreOpen && (
            <motion.div role="menu" aria-label="More links" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.16, ease: "easeOut" }} className="absolute right-0 top-full z-[60] mt-1 w-52 overflow-hidden border border-neutral-200 bg-white p-1.5 shadow-none rounded-none" onMouseEnter={openMore} onMouseLeave={scheduleClose}>
              <Link role="menuitem" href="/wishlist" onClick={() => setIsMoreOpen(false)} className={menuItemClass}><Heart size={18} />Wishlist</Link>
              <Link role="menuitem" href="/page/faq" onClick={() => setIsMoreOpen(false)} className={menuItemClass}><List size={18} />FAQs</Link>
              <Link role="menuitem" href="/page/about" onClick={() => setIsMoreOpen(false)} className={menuItemClass}><UserRound size={18} />About Us</Link>
              <Link role="menuitem" href={callHref} onClick={() => setIsMoreOpen(false)} className={menuItemClass}><Phone size={18} />Call Us</Link>
              <a role="menuitem" href={whatsappHref} target={whatsappNumber ? "_blank" : undefined} rel={whatsappNumber ? "noreferrer" : undefined} onClick={() => setIsMoreOpen(false)} className={menuItemClass}><WhatsAppMark />WhatsApp</a>
            </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <CartDrawer open={isCartOpen} onClose={closeCart} />
    </>
  );
}
