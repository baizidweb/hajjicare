"use client";

import { useActionState, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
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
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-semibold ${active ? "bg-store-primary/10 text-store-primary" : "bg-store-surface-muted text-store-muted"}`}>
      <span className={`size-1.5 rounded-md ${active ? "bg-store-primary" : "bg-store-muted"}`} />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function CategoryForm({ category, roots, onClose }) {
  const [state, formAction, pending] = useActionState(saveCategoryAction, initialActionState);
  const [name, setName] = useState(category?.name || "");
  const [slug, setSlug] = useState(category?.slug || "");
  const [slugEdited, setSlugEdited] = useState(Boolean(category?.slug));
  const [isVisible, setIsVisible] = useState(false);
  const closeTimer = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setIsVisible(true));
    return () => {
      window.cancelAnimationFrame(frame);
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  const handleClose = useCallback(() => {
    setIsVisible(false);
    closeTimer.current = window.setTimeout(onClose, 260);
  }, [onClose]);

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
    <div className={`fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-[3px] transition-opacity duration-300 ease-out motion-reduce:transition-none ${isVisible ? "opacity-100" : "opacity-0"}`} role="presentation" onMouseDown={(event) => event.target === event.currentTarget && handleClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="category-form-title" className={`max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-md border border-store-border bg-store-surface transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${isVisible ? "translate-y-0 scale-100 opacity-100" : "translate-y-5 scale-[0.97] opacity-0"}`}>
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
      <button type="button" onClick={() => onEdit(category)} aria-label={`Edit ${category.name}`} className="flex size-9 cursor-pointer items-center justify-center rounded-md text-store-muted transition-colors hover:bg-store-primary/10 hover:text-store-primary">
        <Pencil size={15} />
      </button>
      <form action={statusAction}>
        <input type="hidden" name="categoryId" value={category._id} />
        <input type="hidden" name="isActive" value={String(!category.isActive)} />
        <button type="submit" disabled={changingStatus} aria-label={category.isActive ? "Deactivate category" : "Activate category"} className="h-9 cursor-pointer rounded-md border border-store-border px-2.5 text-[10px] font-semibold text-store-text-secondary transition-colors hover:border-store-primary/30 hover:bg-store-primary/10 hover:text-store-primary disabled:cursor-not-allowed disabled:opacity-50">
          {changingStatus ? "..." : category.isActive ? "Deactivate" : "Activate"}
        </button>
      </form>
      <form action={deleteAction} onSubmit={(event) => { if (!window.confirm(`Delete "${category.name}"? This cannot be undone.`)) event.preventDefault(); }}>
        <input type="hidden" name="categoryId" value={category._id} />
        <button type="submit" disabled={deleting} aria-label={`Delete ${category.name}`} className="flex size-9 cursor-pointer items-center justify-center rounded-md text-store-muted transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50">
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
  const router = useRouter();
  const searchParams = useSearchParams();
  const roots = categories.filter((item) => !item.parent);

  useEffect(() => {
    if (searchParams.get("action") !== "create") return;
    setEditingCategory(null);
    setDialogOpen(true);
    router.replace("/admin/categories", { scroll: false });
  }, [searchParams, router]);
  const visibleCategories = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return categories.filter((item) => {
      const matchesQuery = !normalized || item.name.toLowerCase().includes(normalized) || item.slug.toLowerCase().includes(normalized);
      const matchesFilter = filter === "all" || (filter === "active" ? item.isActive : !item.isActive);
      return matchesQuery && matchesFilter;
    });
  }, [categories, query, filter]);

  const stats = useMemo(() => {
    const total = categories.length;
    const active = categories.filter((item) => item.isActive).length;
    const inactive = total - active;
    const topLevel = categories.filter((item) => !item.parent).length;
    const subcategories = total - topLevel;
    const categoriesWithProducts = categories.filter((item) => item.productCount > 0).length;

    return {
      total,
      active,
      inactive,
      topLevel,
      subcategories,
      products: categories.reduce((sum, item) => sum + item.productCount, 0),
      categoriesWithProducts,
      activeRate: total ? Math.round((active / total) * 100) : 0,
      inactiveRate: total ? Math.round((inactive / total) * 100) : 0,
      productCoverage: total ? Math.round((categoriesWithProducts / total) * 100) : 0,
      topLevelRate: total ? Math.round((topLevel / total) * 100) : 0,
    };
  }, [categories]);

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
      <div className="mb-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs font-medium text-store-muted transition-colors hover:bg-store-surface-muted hover:text-store-primary"
        >
          <ArrowLeft size={15} />
          Back
        </button>
      </div>
      <section className="flex flex-col justify-between gap-2 border-b border-store-border pb-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-store-primary">
            <FolderTree size={13} /> Catalog / Categories
          </div>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-store-foreground sm:text-2xl">Categories</h1>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-store-muted">Build a clear product hierarchy and keep your storefront navigation organized.</p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex h-10 w-fit cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-4 text-xs font-semibold text-white transition-colors hover:bg-brand-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary focus-visible:ring-offset-2">
          <Plus size={16} /> Add category
        </button>
      </section>

      <section className="mt-3 grid gap-2.5 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Category statistics">
        {[
          {
            label: "Total Categories",
            value: stats.total,
            note: `${stats.topLevel} top-level · ${stats.subcategories} subcategories`,
            icon: FolderTree,
            tone: "border-blue-200/70 bg-blue-50/55",
            iconTone: "bg-blue-100 text-blue-700",
            accent: "bg-blue-600",
            progress: stats.topLevelRate,
            progressLabel: "Top-level categories",
            share: stats.topLevelRate,
          },
          {
            label: "Active Categories",
            value: stats.active,
            note: "Visible in your storefront",
            icon: Check,
            tone: "border-emerald-200/70 bg-emerald-50/55",
            iconTone: "bg-emerald-100 text-emerald-700",
            accent: "bg-emerald-600",
            progress: stats.activeRate,
            progressLabel: "Active share",
            share: stats.activeRate,
          },
          {
            label: "Inactive Categories",
            value: stats.inactive,
            note: "Currently hidden from storefront",
            icon: ShieldAlert,
            tone: "border-violet-200/70 bg-violet-50/55",
            iconTone: "bg-violet-100 text-violet-700",
            accent: "bg-violet-600",
            progress: stats.inactiveRate,
            progressLabel: "Inactive share",
            share: stats.inactiveRate,
          },
          {
            label: "Assigned Products",
            value: stats.products,
            note: `${stats.categoriesWithProducts} categories have products`,
            icon: ImageIcon,
            tone: "border-amber-200/70 bg-amber-50/55",
            iconTone: "bg-amber-100 text-amber-700",
            accent: "bg-amber-600",
            progress: stats.productCoverage,
            progressLabel: "Category coverage",
            share: stats.productCoverage,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.label} className={`relative overflow-hidden rounded-md border p-3 transition-colors duration-200 hover:border-store-primary/35 sm:p-3.5 ${item.tone}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-store-text-secondary">{item.label}</p>
                  <p className="mt-1.5 text-2xl font-semibold leading-none tracking-tight tabular-nums text-store-foreground">
                    {item.value.toLocaleString()}
                  </p>
                </div>
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-md ${item.iconTone}`}>
                  <Icon size={18} strokeWidth={1.8} />
                </span>
              </div>

              <div className="mt-2.5 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-medium text-store-text-secondary">{item.note}</p>
                  <p className="mt-1 text-[10px] text-store-muted">{item.progressLabel}: <span className="font-semibold tabular-nums text-store-text-secondary">{item.share}%</span></p>
                </div>
                <div className="flex h-7 w-[76px] shrink-0 items-end gap-1" aria-hidden="true">
                  {[0.35, 0.55, 0.42, 0.72, 0.58, 0.84, 1].map((height, index) => (
                    <span
                      key={index}
                      className={`w-full rounded-t-sm opacity-80 ${item.accent}`}
                      style={{ height: `${Math.max(4, height * Math.max(item.share, 8) / 100 * 28)}px` }}
                    />
                  ))}
                </div>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-md bg-white/80">
                <div className={`h-full rounded-md ${item.accent} transition-[width] duration-500`} style={{ width: `${item.progress}%` }} />
              </div>
            </article>
          );
        })}
      </section>

      <section className="mt-4 overflow-hidden rounded-md border border-store-border bg-store-surface">
        <div className="flex flex-col gap-3 border-b border-store-border-muted p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-store-foreground">All categories</h2>
            <p className="mt-1 text-[11px] text-store-muted">Showing <span className="font-semibold text-store-text-secondary">{visibleCategories.length}</span> of {categories.length} categories · {stats.active} active</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="flex h-10 min-w-0 items-center gap-2 rounded-md border border-store-border bg-store-surface px-3 focus-within:border-store-primary focus-within:ring-2 focus-within:ring-store-primary/15 sm:w-64">
              <Search size={15} className="shrink-0 text-store-muted" />
              <input type="search" aria-label="Search categories by name or slug" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name or slug..." className="min-w-0 flex-1 bg-transparent text-xs text-store-text-secondary outline-none placeholder:text-store-muted" />
              {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="cursor-pointer text-store-muted hover:text-store-text-secondary"><X size={14} /></button>}
            </label>
            <div className="relative">
              <select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter categories" className="h-10 w-full cursor-pointer appearance-none rounded-md border border-store-border bg-store-surface pl-3 pr-9 text-xs font-medium text-store-text-secondary outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/15 sm:w-36">
                <option value="all">All status ({categories.length})</option>
                <option value="active">Active ({stats.active})</option>
                <option value="inactive">Inactive ({stats.inactive})</option>
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-store-muted" />
            </div>
          </div>
        </div>

        {visibleCategories.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-store-surface-muted">
                <tr className="text-[10px] font-semibold uppercase tracking-[0.12em] text-store-muted">
                  <th className="px-5 py-3">Category</th>
                  <th className="px-4 py-3">Parent</th>
                  <th className="px-4 py-3">Products</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-store-border-muted">
                {visibleCategories.map((category) => (
                  <tr key={category._id} className="group transition-colors hover:bg-store-surface-muted">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className={`flex size-9 shrink-0 items-center justify-center rounded-md ${category.parent ? "bg-store-surface-muted text-store-muted" : "bg-store-primary/10 text-store-primary"}`}>
                          <FolderTree size={16} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-store-foreground">{category.parent ? <span className="mr-1.5 text-slate-300">↳</span> : null}{category.name}</p>
                          <p className="mt-0.5 truncate text-[10px] text-store-muted">/{category.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-store-muted">{category.parent ? parentNames.get(category.parent) || "—" : "Top level"}</td>
                    <td className="px-4 py-3.5 text-xs font-medium tabular-nums text-store-text-secondary">{category.productCount.toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-xs tabular-nums text-store-muted">{category.sortOrder}</td>
                    <td className="px-4 py-3.5"><StatusBadge active={category.isActive} /></td>
                    <td className="px-5 py-3.5"><CategoryRowActions category={category} onEdit={openEdit} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex min-h-[260px] flex-col items-center justify-center px-5 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-md bg-store-surface-muted text-store-muted"><FolderTree size={21} /></span>
            <h3 className="mt-3 text-sm font-semibold text-store-text-secondary">{categories.length ? "No matching categories" : "Your catalog starts here"}</h3>
            <p className="mt-1 max-w-sm text-xs leading-5 text-store-muted">{categories.length ? "Try a different search or status filter." : "Create your first category to organize products and populate the storefront navigation."}</p>
            {!categories.length && <button type="button" onClick={openCreate} className="mt-4 inline-flex h-9 cursor-pointer items-center gap-2 rounded-md bg-store-primary px-3.5 text-xs font-semibold text-white hover:bg-brand-deep-green"><CirclePlus size={14} /> Create first category</button>}
          </div>
        )}
      </section>

      <p className="mt-3 text-[10px] leading-5 text-store-muted">Tip: Deactivate a category to hide it from the storefront without deleting its history. Categories assigned to products cannot be deleted.</p>

      {dialogOpen && <CategoryForm key={editingCategory?._id || "new"} category={editingCategory} roots={roots} onClose={() => setDialogOpen(false)} />}
    </div>
  );
}
