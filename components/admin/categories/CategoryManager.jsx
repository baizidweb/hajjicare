"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check, ChevronDown, FolderTree, Image as ImageIcon, LoaderCircle,
  Pencil, Plus, Search, ShieldAlert, Trash2, X,
} from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Pagination from "@/components/store/shared/Pagination";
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

function CategoryActions({ category }) {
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
    <div className="flex items-center justify-end gap-1.5">
      {message && <span role="status" className="max-w-[220px] text-right text-[10px] leading-4 text-rose-600">{message}</span>}
      <Link href={`/admin/categories/${category._id}/edit`} aria-label={`Edit ${category.name}`} className="flex size-8 cursor-pointer items-center justify-center rounded-md text-store-muted transition-colors hover:bg-store-primary/10 hover:text-store-primary">
        <Pencil size={14} />
      </Link>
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

function CategoryInsights({ stats, topCategories }) {
  const activePercent = stats.total ? (stats.active / stats.total) * 100 : 0;
  const inactivePercent = stats.total ? 100 - activePercent : 0;
  const maxProducts = Math.max(1, ...topCategories.map((item) => item.productCount || 0));

  return (
    <section className="grid gap-3 lg:grid-cols-[minmax(220px,0.8fr)_minmax(280px,1.2fr)_minmax(280px,1.2fr)]" aria-label="Category insights">
      <article className="flex items-center gap-4 rounded-md border border-store-border bg-store-surface p-3.5">
        <div className="relative flex size-[76px] shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(var(--store-primary) 0% ${activePercent}%, #e5e7eb ${activePercent}% 100%)` }}>
          <div className="flex size-[58px] flex-col items-center justify-center rounded-full bg-store-surface">
            <span className="text-lg font-semibold leading-none tabular-nums text-store-foreground">{stats.total}</span>
            <span className="mt-1 text-[9px] text-store-muted">Total</span>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-xs font-semibold text-store-foreground">Category health</h2>
          <p className="mt-1 text-[10px] text-store-muted">{stats.topLevel} parent · {stats.subcategories} subcategories</p>
          <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[10px]">
            <span className="inline-flex items-center gap-1.5 text-store-text-secondary"><span className="size-1.5 rounded-full bg-store-primary" />{stats.active} active</span>
            <span className="inline-flex items-center gap-1.5 text-store-muted"><span className="size-1.5 rounded-full bg-gray-300" />{stats.inactive} inactive</span>
          </div>
        </div>
      </article>

      <article className="rounded-md border border-store-border bg-store-surface p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-semibold text-store-foreground">Status distribution</h2>
            <p className="mt-0.5 text-[10px] text-store-muted">Active vs inactive categories</p>
          </div>
          <span className="text-xs font-semibold tabular-nums text-store-foreground">{Math.round(activePercent)}%</span>
        </div>
        <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-store-surface-muted" role="img" aria-label={`${stats.active} active and ${stats.inactive} inactive categories`}>
          <div className="h-full bg-store-primary transition-[width] duration-300" style={{ width: `${activePercent}%` }} />
          <div className="h-full bg-gray-300 transition-[width] duration-300" style={{ width: `${inactivePercent}%` }} />
        </div>
        <div className="mt-3 flex items-center justify-between text-[10px]">
          <span className="text-store-text-secondary">Active <strong className="ml-1 tabular-nums">{stats.active}</strong></span>
          <span className="text-store-muted">Inactive <strong className="ml-1 tabular-nums">{stats.inactive}</strong></span>
        </div>
        <div className="mt-2 border-t border-store-border-muted pt-2 text-[10px] text-store-muted">Products assigned: <strong className="font-semibold text-store-text-secondary">{stats.products.toLocaleString()}</strong></div>
      </article>

      <article className="rounded-md border border-store-border bg-store-surface p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-semibold text-store-foreground">Top categories</h2>
            <p className="mt-0.5 text-[10px] text-store-muted">By assigned product count</p>
          </div>
          <span className="text-[10px] text-store-muted">Top {topCategories.length}</span>
        </div>
        {topCategories.length ? (
          <div className="mt-3 space-y-2.5">
            {topCategories.map((item) => (
              <div key={item._id} className="grid grid-cols-[minmax(0,1fr)_minmax(54px,1fr)_28px] items-center gap-2">
                <span className="truncate text-[10px] text-store-text-secondary" title={item.name}>{item.name}</span>
                <span className="h-1.5 overflow-hidden rounded-full bg-store-surface-muted">
                  <span className="block h-full rounded-full bg-store-primary" style={{ width: `${((item.productCount || 0) / maxProducts) * 100}%` }} />
                </span>
                <span className="text-right text-[10px] tabular-nums text-store-muted">{item.productCount || 0}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-5 text-center text-[10px] text-store-muted">No product assignments yet.</p>
        )}
      </article>
    </section>
  );
}

export default function CategoryManager({ categories }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const searchParams = useSearchParams();
  const router = useRouter();
  const pageSize = 10;
  const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);

  function resetPagination() {
    if (searchParams.has("page")) router.replace("/admin/categories", { scroll: false });
  }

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
  const topCategories = useMemo(
    () => [...categories].sort((a, b) => (b.productCount || 0) - (a.productCount || 0)).slice(0, 4),
    [categories]
  );

  const pageCount = Math.ceil(visibleCategories.length / pageSize);
  const activePage = Math.min(currentPage, Math.max(1, pageCount));
  const pageCategories = visibleCategories.slice((activePage - 1) * pageSize, activePage * pageSize);

  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <AdminPageHeader
        title="Categories"
        description="Organize products and control how customers browse your catalog."
        action={<Link href="/admin/categories/new" className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-3.5 text-xs font-semibold text-white transition-colors hover:bg-brand-deep-green"><Plus size={15} /> Add category</Link>}
      />

      <CategoryInsights stats={stats} topCategories={topCategories} />

      <section className="mt-3 overflow-hidden rounded-md border border-store-border bg-store-surface">
        <div className="flex flex-col gap-3 border-b border-store-border-muted p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <div>
            <h2 className="text-sm font-semibold text-store-foreground">All categories</h2>
            <p className="mt-0.5 text-[10px] text-store-muted">{visibleCategories.length} results · {stats.active} active</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="flex h-9 min-w-0 items-center gap-2 rounded-md border border-store-border bg-white px-3 focus-within:border-store-primary focus-within:ring-2 focus-within:ring-store-primary/15 sm:w-64">
              <Search size={14} className="shrink-0 text-store-muted" />
              <input type="search" aria-label="Search categories" value={query} onChange={(event) => { setQuery(event.target.value); resetPagination(); }} placeholder="Search categories..." className="min-w-0 flex-1 bg-transparent text-xs text-store-text-secondary outline-none placeholder:text-store-muted" />
              {query && <button type="button" onClick={() => { setQuery(""); resetPagination(); }} aria-label="Clear search" className="cursor-pointer text-store-muted hover:text-store-text-secondary"><X size={13} /></button>}
            </label>
            <div className="relative">
              <select value={filter} onChange={(event) => { setFilter(event.target.value); resetPagination(); }} aria-label="Filter categories" className="h-9 w-full cursor-pointer appearance-none rounded-md border border-store-border bg-white pl-3 pr-8 text-xs font-medium text-store-text-secondary outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/15 sm:w-36">
                <option value="all">All status</option><option value="active">Active</option><option value="inactive">Inactive</option>
              </select>
              <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-store-muted" />
            </div>
          </div>
        </div>

        {pageCategories.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead className="bg-store-surface-muted">
                <tr className="text-[10px] font-semibold uppercase tracking-wider text-store-muted">
                  <th className="px-4 py-2.5">Category</th><th className="px-3 py-2.5">Parent</th><th className="px-3 py-2.5">Products</th><th className="px-3 py-2.5">Order</th><th className="px-3 py-2.5">Status</th><th className="w-[150px] px-4 py-2.5 text-right">Actions</th>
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
                    <td className="px-4 py-2.5"><CategoryActions category={category} /></td>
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
            {!categories.length && <Link href="/admin/categories/new" className="mt-3 inline-flex h-9 cursor-pointer items-center gap-2 rounded-md bg-store-primary px-3.5 text-xs font-semibold text-white hover:bg-brand-deep-green"><Plus size={14} /> Create category</Link>}
          </div>
        )}
        <Pagination page={activePage} totalPages={pageCount} className="px-4 py-3" />
      </section>

      <p className="mt-2 text-[10px] leading-4 text-store-muted">Deactivate a category to hide it without deleting its history. Categories with products or child categories cannot be deleted.</p>

    </div>
  );
}
