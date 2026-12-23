"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, ChevronDown, LoaderCircle } from "lucide-react";
import { saveCategoryAction } from "@/actions/category-actions";
import AdminFormModal from "@/components/admin/AdminFormModal";

const initialActionState = { success: false, message: "" };

export default function CategoryFormModal({ category, roots, onClose, asPage = false }) {
  const [state, formAction, pending] = useActionState(saveCategoryAction, initialActionState);
  const [name, setName] = useState(category?.name || "");
  const [slug, setSlug] = useState(category?.slug || "");
  const [slugEdited, setSlugEdited] = useState(Boolean(category?.slug));
  const [closeRequest, setCloseRequest] = useState(false);
  const router = useRouter();

  function handleClose() {
    if (asPage) {
      router.push("/admin/categories");
      return;
    }
    setCloseRequest(true);
  }

  useEffect(() => {
    if (state.success) {
      router.refresh();
      if (asPage) {
        router.push("/admin/categories");
      } else {
        setCloseRequest(true);
      }
    }
  }, [state, router]);

  function handleNameChange(value) {
    setName(value);
    if (!slugEdited) {
      setSlug(value.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, ""));
    }
  }

  const formContent = (
        <form action={formAction} className="space-y-5 px-6 py-6 sm:px-8 sm:py-7">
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

          <section className="space-y-3 rounded-md border border-store-border bg-store-surface-muted/40 p-4">
            <div>
              <h3 className="text-xs font-semibold text-store-foreground">Search engine settings</h3>
              <p className="mt-1 text-[10px] leading-4 text-store-muted">Optional metadata for this category page. Leave blank to use the category name and description.</p>
            </div>
            <div>
              <label htmlFor="category-seo-title" className="mb-1.5 block text-xs font-semibold text-store-text-secondary">SEO title <span className="font-normal text-store-muted">(max 70 characters)</span></label>
              <input id="category-seo-title" name="seoTitle" maxLength={70} defaultValue={category?.seoTitle || ""} placeholder="Category name | HajjiCare" className="h-10 w-full rounded-md border border-store-border bg-white px-3 text-sm text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
            </div>
            <div>
              <label htmlFor="category-seo-description" className="mb-1.5 block text-xs font-semibold text-store-text-secondary">SEO description <span className="font-normal text-store-muted">(max 160 characters)</span></label>
              <textarea id="category-seo-description" name="seoDescription" rows={2} maxLength={160} defaultValue={category?.seoDescription || ""} placeholder="A concise search result description for this category." className="w-full resize-y rounded-md border border-store-border bg-white px-3 py-2.5 text-sm text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
            </div>
          </section>

          {state.message && !state.success && (
            <p role="alert" className="flex items-start gap-2 rounded-md border border-rose-100 bg-rose-50 px-3 py-2.5 text-xs leading-5 text-rose-700">
              <AlertCircle size={15} className="mt-0.5 shrink-0" /> {state.message}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={handleClose} className="h-10 cursor-pointer rounded-md border border-store-border px-4 text-xs font-semibold text-store-text-secondary transition-colors hover:bg-store-surface-muted">Cancel</button>
            <button type="submit" disabled={pending} className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-5 text-xs font-semibold text-white transition-colors hover:bg-brand-deep-green disabled:cursor-not-allowed disabled:opacity-60">
              {pending ? <LoaderCircle size={15} className="animate-spin" /> : <Check size={15} />}
              {pending ? "Saving..." : category ? "Save changes" : "Create category"}
            </button>
          </div>
        </form>
  );

  if (asPage) {
    return (
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-store-primary">Catalog management</p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-store-foreground">Create category</h1>
          <p className="mt-1 text-xs text-store-muted">Add a category to organize products and storefront navigation.</p>
        </div>
        <section className="overflow-hidden rounded-md border border-store-border bg-store-surface">
          <div className="border-b border-store-border-muted px-6 py-4">
            <h2 className="text-sm font-semibold text-store-foreground">Category details</h2>
            <p className="mt-1 text-[11px] text-store-muted">Fields marked with * are required.</p>
          </div>
          {formContent}
        </section>
      </div>
    );
  }

  return (
    <AdminFormModal eyebrow="Catalog management" title="Edit category" description="Keep your product catalog easy to browse." onClose={onClose} closeRequest={closeRequest}>
      {formContent}
    </AdminFormModal>
  );
}

