"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Check, ChevronDown, LoaderCircle } from "lucide-react";
import { saveCategoryAction } from "@/actions/category-actions";
import SlugField from "@/components/shared/SlugField";
import Input from "@/components/shared/form/Input";
import Select from "@/components/shared/form/Select";
import Textarea from "@/components/shared/form/Textarea";

const initialActionState = { success: false, message: "" };

function FieldLabel({ htmlFor, children }) {
  return <label htmlFor={htmlFor} className="mb-1.5 block text-small font-semibold text-secondary">{children}</label>;
}

export default function CategoryForm({ category = null, roots = [] }) {
  const [state, formAction, pending] = useActionState(saveCategoryAction, initialActionState);
  const [name, setName] = useState(category?.name || "");
  const [slug, setSlug] = useState(category?.slug || "");
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      router.push("/admin/categories");
      router.refresh();
    }
  }, [state, router]);

  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <Link href="/admin/categories" className="mb-4 inline-flex items-center gap-2 text-small font-semibold text-muted transition-colors hover:text-primary">
        <ArrowLeft size={14} /> Back to categories
      </Link>

      <header className="mb-5 flex flex-col gap-2 border-b border-border-muted pb-4 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-small font-bold uppercase tracking-[0.16em] text-primary">Category settings</p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">{category ? "Edit category" : "Create category"}</h1>
          <p className="mt-1 text-small leading-5 text-muted">{category ? "Update category details, navigation and search appearance." : "Set up a category to organize products and storefront navigation."}</p>
        </div>
        {category && <span className="inline-flex w-fit items-center rounded-md bg-surface-muted px-2.5 py-1 text-small font-semibold text-muted">Editing existing category</span>}
      </header>

      <form action={formAction} className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_290px]">
        <Input type="hidden" name="categoryId" value={category?._id || ""} />

        <div className="space-y-4">
          <section className="rounded-md border border-border bg-surface p-4 sm:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-foreground">Basic information</h2>
              <p className="mt-1 text-small text-muted">The name and URL identify this category across the storefront.</p>
            </div>

            <div className="space-y-4">
              <div>
                <FieldLabel htmlFor="category-name">Category name <span className="text-rose-500">*</span></FieldLabel>
                <Input id="category-name" name="name" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={100} placeholder="e.g. Ihram & Hajj Essentials" className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle" />
              </div>

              <SlugField id="category-slug" value={slug} onChange={setSlug} sourceValue={name} helperText="Used in the category URL. Edit the generated slug or regenerate it from the category name." placeholder="ihram-hajj-essentials" />

              <div>
                <FieldLabel htmlFor="category-description">Description <span className="font-normal text-muted">(optional)</span></FieldLabel>
                <Textarea id="category-description" name="description" rows={4} maxLength={500} defaultValue={category?.description || ""} placeholder="Write a short introduction to help customers understand this category." className="w-full resize-y rounded-md border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle" />
                <p className="mt-1 text-small text-muted">Up to 500 characters.</p>
              </div>

              <div>
                <FieldLabel htmlFor="category-image">Category image URL <span className="font-normal text-muted">(optional)</span></FieldLabel>
                <Input id="category-image" name="image" type="url" defaultValue={category?.image || ""} placeholder="https://" className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle" />
              </div>
            </div>
          </section>

          <section className="rounded-md border border-border bg-surface p-4 sm:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-foreground">Organization</h2>
              <p className="mt-1 text-small text-muted">Choose where this category appears in the category structure.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="category-parent">Parent category</FieldLabel>
                <div className="relative">
                  <Select id="category-parent" name="parent" defaultValue={category?.parent || ""} className="h-11 w-full cursor-pointer appearance-none rounded-md border border-border bg-surface px-3 pr-9 text-sm text-secondary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle">
                    <option value="">Top-level category</option>
                    {roots.filter((item) => item._id !== category?._id).map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
                  </Select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                </div>
                <p className="mt-1 text-small text-muted">Only top-level categories can be selected as parents.</p>
              </div>
              <div>
                <FieldLabel htmlFor="category-sort">Display order</FieldLabel>
                <Input id="category-sort" name="sortOrder" type="number" min="0" max="9999" step="1" defaultValue={category?.sortOrder ?? 0} className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle" />
                <p className="mt-1 text-small text-muted">Lower numbers appear first.</p>
              </div>
            </div>
          </section>

          <section className="rounded-md border border-border bg-surface p-4 sm:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-foreground">Search engine settings</h2>
              <p className="mt-1 text-small text-muted">Optional metadata used by search engines on the category page.</p>
            </div>
            <div className="space-y-4">
              <div>
                <FieldLabel htmlFor="category-seo-title">SEO title <span className="font-normal text-muted">(max 70 characters)</span></FieldLabel>
                <Input id="category-seo-title" name="seoTitle" maxLength={70} defaultValue={category?.seoTitle || ""} placeholder="Category name | HajjiCare" className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle" />
              </div>
              <div>
                <FieldLabel htmlFor="category-seo-description">SEO description <span className="font-normal text-muted">(max 160 characters)</span></FieldLabel>
                <Textarea id="category-seo-description" name="seoDescription" rows={3} maxLength={160} defaultValue={category?.seoDescription || ""} placeholder="A concise description for search result snippets." className="w-full resize-y rounded-md border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle" />
              </div>
            </div>
          </section>

          {state.message && !state.success && (
            <p role="alert" className="flex items-start gap-2 rounded-md border border-danger/20 bg-danger/10 px-3 py-2.5 text-small leading-5 text-danger">
              <AlertCircle size={15} className="mt-0.5 shrink-0" /> {state.message}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Link href="/admin/categories" className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md border border-border px-4 text-small font-semibold text-secondary transition-colors hover:bg-surface-muted">Cancel</Link>
            <button type="submit" disabled={pending} className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-5 text-small font-semibold text-inverse transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60">
              {pending ? <LoaderCircle size={15} className="animate-spin" /> : <Check size={15} />}
              {pending ? "Saving..." : category ? "Save category" : "Create category"}
            </button>
          </div>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-5">
          <section className="rounded-md border border-border bg-surface p-4">
            <h2 className="text-small font-semibold text-foreground">URL preview</h2>
            <p className="mt-2 break-all rounded-md bg-surface-muted px-3 py-2.5 text-small leading-5 text-muted">
              /collections/<span className="font-semibold text-primary">{slug || "your-category-slug"}</span>
            </p>
            <p className="mt-2 text-small leading-4 text-muted">Keep URLs short, descriptive and easy to read. Changing a published slug may affect existing links.</p>
          </section>

          <section className="rounded-md border border-border bg-surface p-4">
            <h2 className="text-small font-semibold text-foreground">Category setup tips</h2>
            <ul className="mt-2 space-y-2 text-small leading-5 text-muted">
              <li>• Use a clear name customers can understand.</li>
              <li>• Keep the category hierarchy simple.</li>
              <li>• Add a useful description for category visitors.</li>
              <li>• Write a unique SEO title and description when needed.</li>
            </ul>
          </section>
        </aside>
      </form>
    </div>
  );
}
