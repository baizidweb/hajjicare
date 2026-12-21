"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  ChevronDown,
  CirclePlus,
  FolderTree,
  Image as ImageIcon,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteCategoryAction,
  saveCategoryAction,
  toggleCategoryStatusAction,
} from "@/actions/category-actions";

const initialActionState = { success: false, message: "" };

function StatusBadge({ active }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-semibold ${active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
      <span className={`size-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-slate-400"}`} />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function CategoryForm({ category, roots, onClose }) {
  const [state, formAction, pending] = useActionState(saveCategoryAction, initialActionState);
  const [name, setName] = useState(category?.name || "");
  const [slug, setSlug] = useState(category?.slug || "");
  const [slugEdited, setSlugEdited] = useState(Boolean(category?.slug));
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      router.refresh();
      onClose();
    }
  }, [state, router, onClose]);

  function handleNameChange(value) {
    setName(value);
    if (!slugEdited) {
      setSlug(value.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, ""));
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-[2px]" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="category-form-title" className="max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-500">Catalog management</p>
            <h2 id="category-form-title" className="mt-1 text-lg font-semibold text-slate-900">{category ? "Edit category" : "Create category"}</h2>
            <p className="mt-1 text-xs text-slate-500">Keep your product catalog easy to browse.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>

        <form action={formAction} className="space-y-4 px-5 py-5 sm:px-6">
          <input type="hidden" name="categoryId" value={category?._id || ""} />
          <div>
            <label htmlFor="category-name" className="mb-1.5 block text-xs font-semibold text-slate-700">Category name <span className="text-rose-500">*</span></label>
            <input id="category-name" name="name" value={name} onChange={(event) => handleNameChange(event.target.value)} required minLength={2} maxLength={100} placeholder="e.g. Ihram & Hajj Essentials" className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
          </div>

          <div>
            <label htmlFor="category-slug" className="mb-1.5 block text-xs font-semibold text-slate-700">URL slug</label>
            <input id="category-slug" name="slug" value={slug} onChange={(event) => { setSlugEdited(true); setSlug(event.target.value); }} maxLength={120} placeholder="ihram-hajj-essentials" className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
            <p className="mt-1 text-[10px] text-slate-400">Used in storefront category URLs. Leave empty to generate from the name.</p>
          </div>

          <div>
            <label htmlFor="category-parent" className="mb-1.5 block text-xs font-semibold text-slate-700">Parent category</label>
            <div className="relative">
              <select id="category-parent" name="parent" defaultValue={category?.parent || ""} className="h-11 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-9 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
                <option value="">Top-level category</option>
                {roots.filter((item) => item._id !== category?._id).map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            </div>
            <p className="mt-1 text-[10px] text-slate-400">For a clean navigation structure, only one child level is supported.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="category-sort" className="mb-1.5 block text-xs font-semibold text-slate-700">Display order</label>
              <input id="category-sort" name="sortOrder" type="number" min="0" max="9999" step="1" defaultValue={category?.sortOrder ?? 0} className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
            </div>
            <div>
              <label htmlFor="category-image" className="mb-1.5 block text-xs font-semibold text-slate-700">Image URL <span className="font-normal text-slate-400">(optional)</span></label>
              <input id="category-image" name="image" type="url" defaultValue={category?.image || ""} placeholder="https://" className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
            </div>
          </div>

          <div>
            <label htmlFor="category-description" className="mb-1.5 block text-xs font-semibold text-slate-700">Description <span className="font-normal text-slate-400">(optional)</span></label>
            <textarea id="category-description" name="description" rows={3} maxLength={500} defaultValue={category?.description || ""} placeholder="A short description for internal catalog organization." className="w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
          </div>

          {state.message && !state.success && (
            <p role="alert" className="flex items-start gap-2 rounded-lg border border-rose-100 bg-rose-50 px-3 py-2.5 text-xs leading-5 text-rose-700">
              <AlertCircle size={15} className="mt-0.5 shrink-0" /> {state.message}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="h-10 cursor-pointer rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={pending} className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
              {pending ? <LoaderCircle size={15} className="animate-spin" /> : <Check size={15} />}
              {pending ? "Saving..." : category ? "Save changes" : "Create category"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function CategoryRowActions({ category, onEdit }) {
  const [deleteState, deleteAction, deleting] = useActionState(deleteCategoryAction, initialActionState);
  const [statusState, statusAction, changingStatus] = useActionState(toggleCategoryStatusAction, initialActionState);
  const [message, setMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    const result = deleteState.success || statusState.success;
    if (result) router.refresh();
    if (deleteState.message) setMessage(deleteState.message);
    if (statusState.message) setMessage(statusState.message);
  }, [deleteState, statusState, router]);

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <button type="button" onClick={() => onEdit(category)} aria-label={`Edit ${category.name}`} className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-600">
        <Pencil size={15} />
      </button>
      <form action={statusAction}>
        <input type="hidden" name="categoryId" value={category._id} />
        <input type="hidden" name="isActive" value={String(!category.isActive)} />
        <button type="submit" disabled={changingStatus} aria-label={category.isActive ? "Deactivate category" : "Activate category"} className="h-9 cursor-pointer rounded-lg border border-slate-200 px-2.5 text-[10px] font-semibold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50">
          {changingStatus ? "..." : category.isActive ? "Deactivate" : "Activate"}
        </button>
      </form>
      <form action={deleteAction} onSubmit={(event) => { if (!window.confirm(`Delete "${category.name}"? This cannot be undone.`)) event.preventDefault(); }}>
        <input type="hidden" name="categoryId" value={category._id} />
        <button type="submit" disabled={deleting} aria-label={`Delete ${category.name}`} className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50">
          {deleting ? <LoaderCircle size={15} className="animate-spin" /> : <Trash2 size={15} />}
        </button>
      </form>
      {message && <span role="status" className="w-full text-right text-[10px] text-rose-600">{message}</span>}
    </div>
  );
}

export default function CategoryManager({ categories }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const roots = categories.filter((item) => !item.parent);
  const visibleCategories = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return categories.filter((item) => {
      const matchesQuery = !normalized || item.name.toLowerCase().includes(normalized) || item.slug.toLowerCase().includes(normalized);
      const matchesFilter = filter === "all" || (filter === "active" ? item.isActive : !item.isActive);
      return matchesQuery && matchesFilter;
    });
  }, [categories, query, filter]);

  const stats = useMemo(() => ({
    total: categories.length,
    active: categories.filter((item) => item.isActive).length,
    inactive: categories.filter((item) => !item.isActive).length,
    products: categories.reduce((sum, item) => sum + item.productCount, 0),
  }), [categories]);

  const parentNames = new Map(categories.map((item) => [item._id, item.name]));

  function openCreate() {
    setEditingCategory(null);
    setDialogOpen(true);
  }

  function openEdit(category) {
    setEditingCategory(category);
    setDialogOpen(true);
  }

  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-indigo-600">
            <FolderTree size={14} /> Catalog / Categories
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">Categories</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">Build a clear product hierarchy and keep your storefront navigation organized.</p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex h-10 w-fit cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-4 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2">
          <Plus size={16} /> Add category
        </button>
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Category statistics">
        {[
          { label: "Total categories", value: stats.total, note: "Across all levels", icon: FolderTree, tint: "bg-indigo-50 text-indigo-600" },
          { label: "Active", value: stats.active, note: "Visible in storefront", icon: Check, tint: "bg-emerald-50 text-emerald-600" },
          { label: "Inactive", value: stats.inactive, note: "Hidden from storefront", icon: ShieldAlert, tint: "bg-amber-50 text-amber-600" },
          { label: "Assigned products", value: stats.products, note: "Products in these categories", icon: ImageIcon, tint: "bg-sky-50 text-sky-600" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.label} className="rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">{item.label}</p>
                <span className={`flex size-9 items-center justify-center rounded-lg ${item.tint}`}><Icon size={17} /></span>
              </div>
              <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">{item.value.toLocaleString()}</p>
              <p className="mt-1 text-[10px] text-slate-400">{item.note}</p>
            </article>
          );
        })}
      </section>

      <section className="mt-6 overflow-hidden rounded-xl border border-slate-200/80 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">All categories</h2>
            <p className="mt-1 text-[11px] text-slate-400">{visibleCategories.length} of {categories.length} categories</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="flex h-10 min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 sm:w-64">
              <Search size={15} className="shrink-0 text-slate-400" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search categories..." className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400" />
              {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="cursor-pointer text-slate-400 hover:text-slate-700"><X size={14} /></button>}
            </label>
            <div className="relative">
              <select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter categories" className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-xs font-medium text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 sm:w-36">
                <option value="all">All status</option>
                <option value="active">Active only</option>
                <option value="inactive">Inactive only</option>
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
        </div>

        {visibleCategories.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-slate-50/80">
                <tr className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  <th className="px-5 py-3">Category</th>
                  <th className="px-4 py-3">Parent</th>
                  <th className="px-4 py-3">Products</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleCategories.map((category) => (
                  <tr key={category._id} className="group transition-colors hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${category.parent ? "bg-slate-100 text-slate-500" : "bg-indigo-50 text-indigo-600"}`}>
                          <FolderTree size={16} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-800">{category.parent ? <span className="mr-1.5 text-slate-300">↳</span> : null}{category.name}</p>
                          <p className="mt-0.5 truncate text-[10px] text-slate-400">/{category.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{category.parent ? parentNames.get(category.parent) || "—" : "Top level"}</td>
                    <td className="px-4 py-3.5 text-xs font-medium tabular-nums text-slate-700">{category.productCount.toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-xs tabular-nums text-slate-500">{category.sortOrder}</td>
                    <td className="px-4 py-3.5"><StatusBadge active={category.isActive} /></td>
                    <td className="px-5 py-3.5"><CategoryRowActions category={category} onEdit={openEdit} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex min-h-[260px] flex-col items-center justify-center px-5 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400"><FolderTree size={21} /></span>
            <h3 className="mt-3 text-sm font-semibold text-slate-700">{categories.length ? "No matching categories" : "Your catalog starts here"}</h3>
            <p className="mt-1 max-w-sm text-xs leading-5 text-slate-400">{categories.length ? "Try a different search or status filter." : "Create your first category to organize products and populate the storefront navigation."}</p>
            {!categories.length && <button type="button" onClick={openCreate} className="mt-4 inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-[#4F46E5] px-3.5 text-xs font-semibold text-white hover:bg-indigo-700"><CirclePlus size={14} /> Create first category</button>}
          </div>
        )}
      </section>

      <p className="mt-3 text-[10px] leading-5 text-slate-400">Tip: Deactivate a category to hide it from the storefront without deleting its history. Categories assigned to products cannot be deleted.</p>

      {dialogOpen && <CategoryForm key={editingCategory?._id || "new"} category={editingCategory} roots={roots} onClose={() => setDialogOpen(false)} />}
    </div>
  );
}
