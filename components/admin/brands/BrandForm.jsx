"use client";

import { useActionState, useEffect, useState } from "react";
import { AlertCircle, Check, Image as ImageIcon, LoaderCircle, Tag } from "lucide-react";
import { useRouter } from "next/navigation";
import { saveBrandAction } from "@/actions/brand-actions";
import AdminFormModal from "@/components/admin/shared/AdminFormModal";
import SlugField from "@/components/admin/shared/SlugField";

const initialState = { success: false, message: "" };

export default function BrandForm({ brand = null, onClose }) {
  const [state, formAction, pending] = useActionState(saveBrandAction, initialState);
  const [name, setName] = useState(brand?.name || "");
  const [slug, setSlug] = useState(brand?.slug || "");
  const [logo, setLogo] = useState(brand?.logo || "");
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      router.refresh();
      onClose?.();
    }
  }, [state, router, onClose]);

  return (
    <AdminFormModal
      eyebrow="Catalog management"
      title={brand ? "Edit brand" : "Create brand"}
      description={brand ? "Update brand details and storefront visibility." : "Add a brand to organize products and storefront browsing."}
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      <form action={formAction} className="px-5 pb-5 sm:px-6 sm:pb-6">
        <input type="hidden" name="brandId" value={brand?._id || ""} />
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
          <div className="min-w-0 space-y-3.5">
            <div>
              <label htmlFor="brand-name" className="mb-1.5 block text-xs font-semibold text-store-text-secondary">Brand name <span className="text-rose-500">*</span></label>
              <input id="brand-name" name="name" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={100} placeholder="e.g. HajjiCare Essentials" className="h-10 w-full rounded-md border border-store-border bg-white px-3 text-xs text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
            </div>

            <SlugField id="brand-slug" value={slug} onChange={setSlug} sourceValue={name} helperText="Generated from the brand name. You can customize it." placeholder="hajjicare-essentials" />

            <div>
              <label htmlFor="brand-logo" className="mb-1.5 block text-xs font-semibold text-store-text-secondary">Logo image URL</label>
              <input id="brand-logo" name="logo" type="url" value={logo} onChange={(event) => setLogo(event.target.value)} placeholder="https://example.com/brand-logo.webp" className="h-10 w-full rounded-md border border-store-border bg-white px-3 text-xs text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
              <p className="mt-1 text-[10px] text-store-muted">Use a square or transparent PNG/WebP logo.</p>
            </div>

            <div>
              <label htmlFor="brand-description" className="mb-1.5 block text-xs font-semibold text-store-text-secondary">Description <span className="font-normal text-store-muted">(optional)</span></label>
              <textarea id="brand-description" name="description" rows={3} maxLength={500} defaultValue={brand?.description || ""} placeholder="A short introduction about this brand." className="w-full resize-y rounded-md border border-store-border bg-white px-3 py-2.5 text-xs text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
            </div>
          </div>

          <aside className="rounded-md border border-store-border bg-store-surface-muted p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[11px] font-semibold text-store-foreground">Logo preview</p>
              <ImageIcon size={14} className="text-store-muted" />
            </div>
            <div className="flex aspect-square items-center justify-center overflow-hidden rounded-md border border-store-border bg-white p-3">
              {logo ? <img src={logo} alt="" className="size-full object-contain" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : <Tag size={28} className="text-store-muted" />}
            </div>
            <p className="mt-2 text-center text-[10px] leading-4 text-store-muted">Preview of the logo used in your catalog.</p>
          </aside>
        </div>

        {state.message && !state.success && <p role="alert" className="mt-4 flex items-start gap-2 rounded-md border border-rose-100 bg-rose-50 px-3 py-2.5 text-xs leading-5 text-rose-700"><AlertCircle size={15} className="mt-0.5 shrink-0" />{state.message}</p>}

        <div className="mt-5 flex flex-col-reverse gap-2 border-t border-store-border-muted pt-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="h-9 cursor-pointer rounded-md border border-store-border px-4 text-xs font-semibold text-store-text-secondary transition-colors hover:bg-store-surface-muted">Cancel</button>
          <button type="submit" disabled={pending} className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-4 text-xs font-semibold text-white transition-colors hover:bg-brand-deep-green disabled:cursor-not-allowed disabled:opacity-60">
            {pending ? <LoaderCircle size={14} className="animate-spin" /> : <Check size={14} />}
            {pending ? "Saving..." : brand ? "Save changes" : "Create brand"}
          </button>
        </div>
      </form>
    </AdminFormModal>
  );
}
