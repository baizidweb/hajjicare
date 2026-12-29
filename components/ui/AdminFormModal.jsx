"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

export default function AdminFormModal({
  eyebrow = "Admin workspace",
  title,
  description,
  onClose,
  closeRequest = false,
  children,
  maxWidth = "max-w-[560px]",
}) {
  const [isVisible, setIsVisible] = useState(false);
  const closeTimer = useRef(null);
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    let revealFrame = 0;
    const frame = window.requestAnimationFrame(() => {
      revealFrame = window.requestAnimationFrame(() => setIsVisible(true));
      panelRef.current?.querySelector("input:not([type=hidden]), select, textarea, button")?.focus();
    });

    function handleKeyDown(event) {
      if (event.key === "Escape") close();

      if (event.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    }

    function close() {
      setIsVisible(false);
      closeTimer.current = window.setTimeout(() => onCloseRef.current?.(), 360);
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      if (revealFrame) window.cancelAnimationFrame(revealFrame);
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function requestClose() {
    if (!isVisible) return;
    setIsVisible(false);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => onCloseRef.current?.(), 360);
  }

  useEffect(() => {
    if (closeRequest) requestClose();
  }, [closeRequest]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-sm transition-[opacity,backdrop-filter] duration-150 ease-out motion-reduce:transition-none ${isVisible ? "opacity-100" : "opacity-0"}`}
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && requestClose()}
    >
      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-form-modal-title"
        className={`max-h-[min(92vh,860px)] w-full ${maxWidth} overflow-y-auto rounded-lg border border-store-border bg-store-surface transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none ${isVisible ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"}`}
      >
        <div className="flex items-start justify-between px-6 pt-6 pb-2 sm:px-8 sm:pt-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-store-primary">{eyebrow}</p>
            <h2 id="admin-form-modal-title" className="mt-2 text-xl font-semibold tracking-tight text-store-foreground">{title}</h2>
            {description && <p className="mt-1.5 max-w-[38ch] text-sm leading-5 text-store-muted">{description}</p>}
          </div>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Close dialog"
            className="flex size-9 cursor-pointer items-center justify-center rounded-md border border-store-border-muted bg-store-surface text-store-muted transition-colors hover:border-store-border hover:bg-store-surface-muted hover:text-store-foreground"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
