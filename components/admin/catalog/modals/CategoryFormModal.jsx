"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, ChevronDown, LoaderCircle, X } from "lucide-react";
import { saveCategoryAction } from "@/actions/category-actions";

const initialActionState = { success: false, message: "" };

function CategoryForm({ category, roots, onClose }) {
  const [state, formAction, pending] = useActionState(saveCategoryAction, initialActionState);
  const [name, setName] = useState(category?.name || "");
  const [slug, setSlug] = useState(category?.slug || "");
  const [slugEdited, setSlugEdited] = useState(Boolean(category?.slug));
  const [isVisible, setIsVisible] = useState(false);
  const closeTimer = useRef(null);
  const panelRef = useRef(null);
  const router = useRouter();

  const handleClose = useCallback(() => {
    setIsVisible(false);
    closeTimer.current = window.setTimeout(onClose, 360);
  }, [onClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let revealFrame = null;
    const frame = window.requestAnimationFrame(() => {
      revealFrame = window.requestAnimationFrame(() => setIsVisible(true));
      panelRef.current?.querySelector("input:not([type=hidden]), select, textarea")?.focus();
    });

    function handleKeyDown(event) {
      if (event.key === "Escape") handleClose();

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

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      if (revealFrame) window.cancelAnimationFrame(revealFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, [handleClose]);

  useEffect(() => {
    if (state.success) {
      router.refresh();
      handleClose();
    }
  }, [state, router, handleClose]);

  function handleNameChange(value) {
    setName(value);
    if (!slugEdited) {
      setSlug(value.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, ""));
    }
  }

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-sm transition-[opacity,backdrop-filter] duration-350 ease-out motion-reduce:transition-none ${isVisible ? "opacity-100" : "opacity-0"}`} role="presentation" onMouseDown={(event) => event.target === event.currentTarget && handleClose()}>
      <section ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="category-form-title" className={`max-h-[min(92vh,860px)] w-full max-w-[560px] overflow-y-auto rounded-md border border-store-border bg-store-surface will-change-[transform,opacity] transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${isVisible ? "translate-y-0 scale-100 opacity-100" : "translate-y-8 scale-[0.94] opacity-0"}`}>
        <div className="flex items-start justify-between border-b border-store-border-muted px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-store-primary">Catalog management</p>
            <h2 id="category-form-title" className="mt-1 text-lg font-semibold text-store-foreground">{category ? "Edit category" : "Create category"}</h2>
            <p className="mt-1 text-xs text-store-muted">Keep your product catalog easy to browse.</p>
          </div>
          <button type="button" onClick={handleClose} aria-label="Close dialog" className="flex size-9 cursor-pointer items-center justify-center rounded-md text-store-muted transition-colors hover:bg-store-surface-muted hover:text-store-text-secondary">
            <X size={18} />
          </button>
        </div>

        <form action={formAction} className="space-y-4 px-5 py-5 sm:px-6">
          <input type="hidden" name="categoryId" value={category?._id || ""} />
          <div>
            <label htmlFor="category-name" className="mb-1.5 block text-xs font-semibold text-store-text-secondary">Category name <span className="text-rose-500">*</span></label>
            <input id="category-name" name="name" value={name} onChange={(event) => handleNameChange(event.target.value)} required minLength={2} maxLength={100} placeholder="e.g. Ihram & Hajj Essentials" className="h-11 w-full rounded-md border border-store-border bg-store-surface px-3 text-sm text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
          </div>

          <div>
            <label htmlFor="category-slug" className="mb-1.5 block text-xs font-semibold text-store-text-secondary">URL slug</label>
            <input id="category-slug" name="slug" value={slug} onChange={(event) => { setSlugEdited(true); setSlug(event.target.value); }} maxLength={120} placeholder="ihram-hajj-essentials" className="h-11 w-full rounded-md border border-store-border bg-store-surface px-3 text-sm text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
            <p className="mt-1 text-[10px] text-store-muted">Used in storefront category URLs. Leave empty to generate from the name.</p>
          </div>

          <div>
            <label htmlFor="category-parent" className="mb-1.5 block text-xs font-semibold text-store-text-secondary">Parent category</label>
            <div className="relative">
              <select id="category-parent" name="parent" defaultValue={category?.parent || ""} className="h-11 w-full appearance-none rounded-md border border-store-border bg-store-surface px-3 pr-9 text-sm text-store-text-secondary outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15">
                <option value="">Top-level category</option>
                {roots.filter((item) => item._id !== category?._id).map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-store-muted" />
            </div>
            <p className="mt-1 text-[10px] text-store-muted">For a clean navigation structure, only one child level is supported.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="category-sort" className="mb-1.5 block text-xs font-semibold text-store-text-secondary">Display order</label>
              <input id="category-sort" name="sortOrder" type="number" min="0" max="9999" step="1" defaultValue={category?.sortOrder ?? 0} className="h-11 w-full rounded-md border border-store-border bg-store-surface px-3 text-sm text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
            </div>
            <div>
              <label htmlFor="category-image" className="mb-1.5 block text-xs font-semibold text-store-text-secondary">Image URL <span className="font-normal text-store-muted">(optional)</span></label>
              <input id="category-image" name="image" type="url" defaultValue={category?.image || ""} placeholder="https://" className="h-11 w-full rounded-md border border-store-border bg-store-surface px-3 text-sm text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
            </div>
          </div>

          <div>
            <label htmlFor="category-description" className="mb-1.5 block text-xs font-semibold text-store-text-secondary">Description <span className="font-normal text-store-muted">(optional)</span></label>
            <textarea id="category-description" name="description" rows={3} maxLength={500} defaultValue={category?.description || ""} placeholder="A short introduction shown on the storefront category page." className="w-full resize-y rounded-md border border-store-border bg-store-surface px-3 py-2.5 text-sm text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
          </div>

          {state.message && !state.success && (
            <p role="alert" className="flex items-start gap-2 rounded-md border border-rose-100 bg-rose-50 px-3 py-2.5 text-xs leading-5 text-rose-700">
              <AlertCircle size={15} className="mt-0.5 shrink-0" /> {state.message}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-store-border-muted pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={handleClose} className="h-10 cursor-pointer rounded-md border border-store-border px-4 text-xs font-semibold text-store-text-secondary transition-colors hover:bg-store-surface-muted">Cancel</button>
            <button type="submit" disabled={pending} className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-5 text-xs font-semibold text-white transition-colors hover:bg-brand-deep-green disabled:cursor-not-allowed disabled:opacity-60">
              {pending ? <LoaderCircle size={15} className="animate-spin" /> : <Check size={15} />}
              {pending ? "Saving..." : category ? "Save changes" : "Create category"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

