"use client";
import { useActionState, useEffect, useState } from "react";
import { AlertCircle, Check, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { saveBrandAction } from "@/actions/brand-actions";
import AdminFormModal from "@/components/admin/shared/AdminFormModal";

const initialState = { success: false, message: "" };

export default function BrandForm({ brand = null, onClose }) {
  const [state, formAction, pending] = useActionState(saveBrandAction, initialState);
  const [name, setName] = useState(brand?.name || "");
  const [slug, setSlug] = useState(brand?.slug || "");
  const [slugEdited, setSlugEdited] = useState(Boolean(brand?.slug));
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      router.refresh();
      onClose?.();
    }
  }, [state, router, onClose]);

  function handleNameChange(value) {
    setName(value);
    if (!slugEdited) {
      setSlug(value.toLowerCase().trim().replace(/[^\\p{L}\\p{N}]+/gu, "-").replace(/^-+|-+$/g, ""));
    }
  }

  return (
    <AdminFormModal
      eyebrow="Catalog management"
      title={brand ? "Edit brand" : "Create brand"}
      description={brand ? "Update brand details and storefront visibility." : "Add a brand to organize products and storefront browsing."}
      onClose={onClose}
      maxWidth="max-w-xl"
    >
      <form action={formAction} className="space-y-4 px-5 pb-5 sm:px-6 sm:pb-6">
        <input type="hidden" name="brandId" value={brand?._id || ""} />
        <div>
          <label htmlFor="brand-name" className="mb-1.5 block text-xs font-semibold text-store-text-secondary">Brand name <span className="text-rose-500">*</span></label>
          <input id="brand-name" name="name" value={name} onChange={(event) => handleNameChange(event.target.value)} required minLength={2} maxLength={100} placeholder="e.g. HajjiCare Essentials" className="h-11 w-full rounded-md border border-store-border bg-white px-3 text-sm text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
        </div>
        <div>
          <label htmlFor="brand-slug" className="mb-1.5 block text-xs font-semibold text-store-text-secondary">URL slug</label>
          <input id="brand-slug" name="slug" value={slug} onChange={(event) => { setSlugEdited(true); setSlug(event.target.value); }} maxLength={120} placeholder="hajjicare-essentials" className="h-11 w-full rounded-md border border-store-border bg-white px-3 text-sm text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
          <p className="mt-1 text-[10px] text-store-muted">Used in the brand storefront URL. Leave empty to generate from the name.</p>
        </div>
        <div>
          <label htmlFor="brand-logo" className="mb-1.5 block text-xs font-semibold text-store-text-secondary">Logo URL <span className="font-normal text-store-muted">(optional)</span></label>
          <input id="brand-logo" name="logo" type="url" defaultValue={brand?.logo || ""} placeholder="https://" className="h-11 w-full rounded-md border border-store-border bg-white px-3 text-sm text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
        </div>
        <div>
          <label htmlFor="brand-description" className="mb-1.5 block text-xs font-semibold text-store-text-secondary">Description <span className="font-normal text-store-muted">(optional)</span></label>
          <textarea id="brand-description" name="description" rows={3} maxLength={500} defaultValue={brand?.description || ""} placeholder="A short introduction about this brand." className="w-full resize-y rounded-md border border-store-border bg-white px-3 py-2.5 text-sm text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
        </div>
        {state.message && !state.success && <p role="alert" className="flex items-start gap-2 rounded-md border border-rose-100 bg-rose-50 px-3 py-2.5 text-xs leading-5 text-rose-700"><AlertCircle size={15} className="mt-0.5 shrink-0" />{state.message}</p>}
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="h-10 cursor-pointer rounded-md border border-store-border px-4 text-xs font-semibold text-store-text-secondary transition-colors hover:bg-store-surface-muted">Cancel</button>
          <button type="submit" disabled={pending} className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-5 text-xs font-semibold text-white transition-colors hover:bg-brand-deep-green disabled:cursor-not-allowed disabled:opacity-60">
            {pending ? <LoaderCircle size={15} className="animate-spin" /> : <Check size={15} />}
            {pending ? "Saving..." : brand ? "Save changes" : "Create brand"}
          </button>
        </div>
      </form>
    </AdminFormModal>
  );
}
