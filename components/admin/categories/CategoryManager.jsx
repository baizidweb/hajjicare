"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Check, ChevronDown, FolderTree, Image as ImageIcon, LoaderCircle,
  Pencil, Plus, Search, ShieldAlert, Trash2, X,
} from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Pagination from "@/components/store/shared/Pagination";
import CategoryForm from "@/components/admin/categories/CategoryForm";
import { deleteCategoryAction, toggleCategoryStatusAction } from "@/actions/category-actions";

const initialState = { success: false, message: "" };

function StatusBadge({ active }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-semibold ${active ? "bg-store-primary/10 text-store-primary" : "bg-store-surface-muted text-store-muted"}`}>
      <span className={`size-1.5 rounded-full ${active ? "bg-store-primary" : "bg-store-muted"}`} />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function CategoryActions({ category, onEdit }) {
  const [deleteState, deleteAction, deleting] = useActionState(deleteCategoryAction, initialState);
  const [statusState, statusAction, changing] = useActionState(toggleCategoryStatusAction, initialState);
  const [message, setMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (deleteState.success || statusState.success) router.refresh();
    if (deleteState.message) setMessage(deleteState.message);
    if (statusState.message) setMessage(statusState.message);
  }, [deleteState, statusState, router]);

  return (
    <div className="flex flex-col items-end gap-1">
      {message && <span role="status" className="max-w-[220px] text-right text-[10px] leading-4 text-rose-600">{message}</span>}
      <button type="button" onClick={() => onEdit(category)} aria-label={`Edit ${category.name}`} className="flex size-8 cursor-pointer items-center justify-center rounded-md text-store-muted transition-colors hover:bg-store-primary/10 hover:text-store-primary">
        <Pencil size={14} />
      </button>
      <form action={statusAction}>
        <input type="hidden" name="categoryId" value={category._id} />
        <input type="hidden" name="isActive" value={String(!category.isActive)} />
        <button type="submit" disabled={changing} aria-label={category.isActive ? "Deactivate category" : "Activate category"} className="h-8 cursor-pointer rounded-md border border-store-border px-2 text-[10px] font-semibold text-store-text-secondary transition-colors hover:border-store-primary/30 hover:bg-store-primary/10 hover:text-store-primary disabled:cursor-not-allowed disabled:opacity-50">
          {changing ? <LoaderCircle size={13} className="animate-spin" /> : category.isActive ? "Deactivate" : "Activate"}
        </button>
      </form>
      <form action={deleteAction} onSubmit={(event) => {
        if (!window.confirm(`Delete "${category.name}"? Categories with products or child categories cannot be deleted.`)) event.preventDefault();
      }}>
        <input type="hidden" name="categoryId" value={category._id} />
        <button type="submit" disabled={deleting} aria-label={`Delete ${category.name}`} className="flex size-8 cursor-pointer items-center justify-center rounded-md text-store-muted transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50">
          {deleting ? <LoaderCircle size={14} className="animate-spin" /> : <Trash2 size={14} />}
        </button>
      </form>
    </div>
  );
}

function StatCard({ label, value, note, icon: Icon, percent, tone }) {
  return (
    <article className="rounded-md border border-store-border bg-store-surface p-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-medium text-store-muted">{label}</p>
        <span className={`flex size-8 items-center justify-center rounded-md ${tone}`}><Icon size={16} /></span>
      </div>
      <p className="mt-1 text-2xl font-semibold leading-none tabular-nums text-store-foreground">{value.toLocaleString()}</p>
      <p className="mt-1.5 text-[10px] text-store-muted">{note}</p>
      <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-store-surface-muted">
        <div className="h-full rounded-full bg-store-primary transition-[width] duration-300" style={{ width: `${percent}%` }} />
      </div>
    </article>
  );
}

export default function CategoryManager({ categories }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const searchParams = useSearchParams();
  const router = useRouter();
  const pageSize = 10;
  const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);

  useEffect(() => {
    const action = searchParams.get("action");
    if (action === "create") {
      setEditingCategory(null);
      setFormOpen(true);
    } else if (action === "edit") {
      const categoryId = searchParams.get("id");
      const selectedCategory = categories.find((item) => item._id === categoryId);
      if (selectedCategory) {
        setEditingCategory(selectedCategory);
        setFormOpen(true);
      }
    }
  }, [searchParams, categories]);

  const roots = useMemo(() => categories.filter((item) => !item.parent), [categories]);
  const parentNames = useMemo(() => new Map(categories.map((item) => [item._id, item.name])), [categories]);

  const visibleCategories = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return categories.filter((item) => {
      const matchesQuery = !normalized || item.name.toLowerCase().includes(normalized) || item.slug.toLowerCase().includes(normalized);
      const matchesStatus = filter === "all" || (filter === "active" ? item.isActive : !item.isActive);
      return matchesQuery && matchesStatus;
    });
  }, [categories, query, filter]);

  const stats = useMemo(() => {
    const total = categories.length;
    const active = categories.filter((item) => item.isActive).length;
    const products = categories.reduce((sum, item) => sum + (item.productCount || 0), 0);
    const topLevel = roots.length;
    return { total, active, inactive: total - active, products, topLevel, subcategories: total - topLevel };
  }, [categories, roots]);

  const pageCount = Math.ceil(visibleCategories.length / pageSize);
  const activePage = Math.min(currentPage, Math.max(1, pageCount));
  const pageCategories = visibleCategories.slice((activePage - 1) * pageSize, activePage * pageSize);

  function openCreate() {
    setEditingCategory(null);
    setFormOpen(true);
  }

  function openEdit(category) {
    setEditingCategory(category);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingCategory(null);
    if (searchParams.has("action")) router.replace("/admin/categories", { scroll: false });
  }

  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <AdminPageHeader
        title="Categories"
        description="Organize products and control how customers browse your catalog."
        action={<button type="button" onClick={openCreate} className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-3.5 text-xs font-semibold text-white transition-colors hover:bg-brand-deep-green"><Plus size={15} /> Add category</button>}
      />

      <section className="grid gap-2.5 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Category statistics">
        <StatCard label="Total categories" value={stats.total} note={`${stats.topLevel} parent · ${stats.subcategories} subcategories`} icon={FolderTree} percent={stats.total ? 100 : 0} tone="bg-blue-50 text-blue-700" />
        <StatCard label="Active categories" value={stats.active} note="Visible in the storefront" icon={Check} percent={stats.total ? (stats.active / stats.total) * 100 : 0} tone="bg-emerald-50 text-emerald-700" />
        <StatCard label="Inactive categories" value={stats.inactive} note="Hidden from the storefront" icon={ShieldAlert} percent={stats.total ? (stats.inactive / stats.total) * 100 : 0} tone="bg-amber-50 text-amber-700" />
        <StatCard label="Assigned products" value={stats.products} note="Products across all categories" icon={ImageIcon} percent={stats.products ? 100 : 0} tone="bg-violet-50 text-violet-700" />
      </section>

      <section className="mt-3 overflow-hidden rounded-md border border-store-border bg-store-surface">
        <div className="flex flex-col gap-3 border-b border-store-border-muted p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <div>
            <h2 className="text-sm font-semibold text-store-foreground">All categories</h2>
            <p className="mt-0.5 text-[10px] text-store-muted">{visibleCategories.length} results · {stats.active} active</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="flex h-9 min-w-0 items-center gap-2 rounded-md border border-store-border bg-white px-3 focus-within:border-store-primary focus-within:ring-2 focus-within:ring-store-primary/15 sm:w-64">
              <Search size={14} className="shrink-0 text-store-muted" />
              <input type="search" aria-label="Search categories" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search categories..." className="min-w-0 flex-1 bg-transparent text-xs text-store-text-secondary outline-none placeholder:text-store-muted" />
              {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="cursor-pointer text-store-muted hover:text-store-text-secondary"><X size={13} /></button>}
            </label>
            <div className="relative">
              <select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter categories" className="h-9 w-full cursor-pointer appearance-none rounded-md border border-store-border bg-white pl-3 pr-8 text-xs font-medium text-store-text-secondary outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/15 sm:w-36">
                <option value="all">All status</option><option value="active">Active</option><option value="inactive">Inactive</option>
              </select>
              <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-store-muted" />
            </div>
          </div>
        </div>

        {pageCategories.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-store-surface-muted">
                <tr className="text-[10px] font-semibold uppercase tracking-wider text-store-muted">
                  <th className="px-4 py-2.5">Category</th><th className="px-3 py-2.5">Parent</th><th className="px-3 py-2.5">Products</th><th className="px-3 py-2.5">Order</th><th className="px-3 py-2.5">Status</th><th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-store-border-muted">
                {pageCategories.map((category) => (
                  <tr key={category._id} className="transition-colors hover:bg-store-surface-muted/70">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className={`flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-store-border-muted ${category.image ? "bg-white" : category.parent ? "bg-store-surface-muted text-store-muted" : "bg-store-primary/10 text-store-primary"}`}>
                          {category.image ? <img src={category.image} alt="" className="size-full object-cover" /> : <FolderTree size={15} />}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-store-foreground">{category.parent && <span className="mr-1.5 text-store-muted">↳</span>}{category.name}</p>
                          <p className="mt-0.5 truncate text-[10px] text-store-muted">/{category.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-[11px] text-store-muted">{category.parent ? parentNames.get(category.parent) || "—" : "Top level"}</td>
                    <td className="px-3 py-2.5 text-xs font-medium tabular-nums text-store-text-secondary">{(category.productCount || 0).toLocaleString()}</td>
                    <td className="px-3 py-2.5 text-xs tabular-nums text-store-muted">{category.sortOrder}</td>
                    <td className="px-3 py-2.5"><StatusBadge active={category.isActive} /></td>
                    <td className="px-4 py-2.5"><CategoryActions category={category} onEdit={openEdit} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex min-h-[220px] flex-col items-center justify-center px-5 py-9 text-center">
            <span className="flex size-11 items-center justify-center rounded-md bg-store-surface-muted text-store-muted"><FolderTree size={20} /></span>
            <h3 className="mt-3 text-sm font-semibold text-store-text-secondary">{categories.length ? "No matching categories" : "Your catalog starts here"}</h3>
            <p className="mt-1 max-w-sm text-xs leading-5 text-store-muted">{categories.length ? "Try another search or status filter." : "Create your first category to organize products and storefront navigation."}</p>
            {!categories.length && <button type="button" onClick={openCreate} className="mt-3 inline-flex h-9 cursor-pointer items-center gap-2 rounded-md bg-store-primary px-3.5 text-xs font-semibold text-white hover:bg-brand-deep-green"><Plus size={14} /> Create category</button>}
          </div>
        )}
        <Pagination page={activePage} totalPages={pageCount} className="px-4 py-3" />
      </section>

      <p className="mt-2 text-[10px] leading-4 text-store-muted">Deactivate a category to hide it without deleting its history. Categories with products or child categories cannot be deleted.</p>

      {formOpen && <CategoryForm category={editingCategory} roots={roots} onClose={closeForm} />}
    </div>
  );
}
