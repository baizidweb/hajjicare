"use client";

import { useActionState, useEffect, useState } from "react";
import { AlertCircle, Check, ChevronDown, FolderTree, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { saveCategoryAction } from "@/actions/category-actions";
import AdminFormModal from "@/components/admin/shared/AdminFormModal";
import SlugField from "@/components/admin/shared/SlugField";

const initialState = { success: false, message: "" };

function FieldLabel({ htmlFor, children, required = false }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-semibold text-store-text-secondary">
      {children} {required && <span className="text-rose-500">*</span>}
    </label>
  );
}

const inputClass = "h-10 w-full rounded-md border border-store-border bg-white px-3 text-xs text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15";
const textareaClass = "w-full resize-y rounded-md border border-store-border bg-white px-3 py-2.5 text-xs text-store-foreground outline-none transition focus:border-store-primary focus:ring-2 focus:ring-store-primary/15";

export default function CategoryForm({ category = null, roots = [], onClose }) {
  const [state, formAction, pending] = useActionState(saveCategoryAction, initialState);
  const [name, setName] = useState(category?.name || "");
  const [slug, setSlug] = useState(category?.slug || "");
  const [image, setImage] = useState(category?.image || "");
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
      title={category ? "Edit category" : "Create category"}
      description={category ? "Update category details, hierarchy and search appearance." : "Add a category to organize products and storefront navigation."}
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <form action={formAction} className="px-5 pb-5 sm:px-6 sm:pb-6">
        <input type="hidden" name="categoryId" value={category?._id || ""} />

        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
          <div className="min-w-0 space-y-4">
            <section className="space-y-3.5">
              <div>
                <h3 className="text-xs font-semibold text-store-foreground">Basic information</h3>
                <p className="mt-1 text-[10px] text-store-muted">Category name, URL and customer-facing description.</p>
              </div>

              <div>
                <FieldLabel htmlFor="category-name" required>Category name</FieldLabel>
                <input id="category-name" name="name" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={100} placeholder="e.g. Ihram & Hajj Essentials" className={inputClass} />
              </div>

              <SlugField
                id="category-slug"
                value={slug}
                onChange={setSlug}
                sourceValue={name}
                helperText="Used in the category URL. Keep it short and descriptive."
                placeholder="ihram-hajj-essentials"
              />

              <div>
                <FieldLabel htmlFor="category-description">Description</FieldLabel>
                <textarea id="category-description" name="description" rows={3} maxLength={500} defaultValue={category?.description || ""} placeholder="A short introduction to this category." className={textareaClass} />
                <p className="mt-1 text-right text-[10px] text-store-muted">Maximum 500 characters</p>
              </div>

              <div>
                <FieldLabel htmlFor="category-image">Image URL</FieldLabel>
                <input id="category-image" name="image" type="url" value={image} onChange={(event) => setImage(event.target.value)} placeholder="https://example.com/category-image.webp" className={inputClass} />
              </div>
            </section>

            <section className="border-t border-store-border-muted pt-4">
              <h3 className="text-xs font-semibold text-store-foreground">Organization</h3>
              <p className="mt-1 text-[10px] text-store-muted">Set the parent category and display position.</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="category-parent">Parent category</FieldLabel>
                  <div className="relative">
                    <select id="category-parent" name="parent" defaultValue={category?.parent || ""} className={inputClass + " cursor-pointer appearance-none pr-9"}>
                      <option value="">Top-level category</option>
                      {roots.filter((item) => item._id !== category?._id).map((item) => (
                        <option key={item._id} value={item._id}>{item.name}</option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-store-muted" />
                  </div>
                </div>
                <div>
                  <FieldLabel htmlFor="category-sort">Display order</FieldLabel>
                  <input id="category-sort" name="sortOrder" type="number" min="0" max="9999" step="1" defaultValue={category?.sortOrder ?? 0} className={inputClass} />
                </div>
              </div>
            </section>

            <details className="group border-t border-store-border-muted pt-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold text-store-foreground">
                Search engine settings
                <ChevronDown size={15} className="text-store-muted transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-1 text-[10px] text-store-muted">Optional metadata for search engine results.</p>
              <div className="mt-3 space-y-3">
                <div>
                  <FieldLabel htmlFor="category-seo-title">SEO title</FieldLabel>
                  <input id="category-seo-title" name="seoTitle" maxLength={70} defaultValue={category?.seoTitle || ""} placeholder="Category name | HajjiCare" className={inputClass} />
                  <p className="mt-1 text-right text-[10px] text-store-muted">Maximum 70 characters</p>
                </div>
                <div>
                  <FieldLabel htmlFor="category-seo-description">SEO description</FieldLabel>
                  <textarea id="category-seo-description" name="seoDescription" rows={2} maxLength={160} defaultValue={category?.seoDescription || ""} placeholder="A concise description for search results." className={textareaClass} />
                  <p className="mt-1 text-right text-[10px] text-store-muted">Maximum 160 characters</p>
                </div>
              </div>
            </details>
          </div>

          <aside className="space-y-3">
            <div className="rounded-md border border-store-border bg-store-surface-muted p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[11px] font-semibold text-store-foreground">Image preview</p>
                <FolderTree size={14} className="text-store-muted" />
              </div>
              <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md border border-store-border bg-white">
                {image ? (
                  <img src={image} alt="" className="size-full object-cover" onError={(event) => { event.currentTarget.style.display = "none"; }} />
                ) : (
                  <div className="px-3 text-center text-[10px] leading-4 text-store-muted">Add an image URL to preview the category image.</div>
                )}
              </div>
              <p className="mt-2 break-all text-[10px] leading-4 text-store-muted">/collections/{slug || "category-slug"}</p>
            </div>
            <div className="rounded-md border border-store-border p-3">
              <p className="text-[11px] font-semibold text-store-foreground">Helpful tips</p>
              <ul className="mt-2 space-y-1.5 text-[10px] leading-4 text-store-muted">
                <li>• Use a clear, customer-friendly name.</li>
                <li>• Keep the category hierarchy simple.</li>
                <li>• Use optimized landscape images.</li>
                <li>• Avoid changing published slugs unnecessarily.</li>
              </ul>
            </div>
          </aside>
        </div>

        {state.message && !state.success && (
          <p role="alert" className="mt-4 flex items-start gap-2 rounded-md border border-rose-100 bg-rose-50 px-3 py-2.5 text-xs leading-5 text-rose-700">
            <AlertCircle size={15} className="mt-0.5 shrink-0" /> {state.message}
          </p>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 border-t border-store-border-muted pt-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="h-9 cursor-pointer rounded-md border border-store-border px-4 text-xs font-semibold text-store-text-secondary transition-colors hover:bg-store-surface-muted">Cancel</button>
          <button type="submit" disabled={pending} className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-4 text-xs font-semibold text-white transition-colors hover:bg-brand-deep-green disabled:cursor-not-allowed disabled:opacity-60">
            {pending ? <LoaderCircle size={14} className="animate-spin" /> : <Check size={14} />}
            {pending ? "Saving..." : category ? "Save changes" : "Create category"}
          </button>
        </div>
      </form>
    </AdminFormModal>
  );
}
