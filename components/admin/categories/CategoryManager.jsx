"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2, ChevronDown, FolderTree, GitBranch, LoaderCircle, Package, Pencil, Plus, RotateCcw, Search, Tags, Trash2, X,
} from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Pagination from "@/components/shared/Pagination";
import { deleteCategoryAction, permanentlyDeleteCategoryAction, restoreCategoryAction, toggleCategoryStatusAction } from "@/actions/category-actions";

const initialState = { success: false, message: "" };

function CategoryImage({ image, name, isSubcategory }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = image && !imageFailed;

  return (
    <span className={`flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-store-border-muted ${showImage ? "bg-white" : isSubcategory ? "bg-store-surface-muted text-store-muted" : "bg-store-primary/10 text-store-primary"}`}>
      {showImage ? (
        <img
          src={image}
          alt={name}
          className="size-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <FolderTree size={16} aria-hidden="true" />
      )}
    </span>
  );
}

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
  const [restoreState, restoreAction, restoring] = useActionState(restoreCategoryAction, initialState);
  const [permanentState, permanentAction, permanentlyDeleting] = useActionState(permanentlyDeleteCategoryAction, initialState);
  const [statusState, statusAction, changing] = useActionState(toggleCategoryStatusAction, initialState);
  const [message, setMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (deleteState.success || restoreState.success || permanentState.success || statusState.success) router.refresh();
    const nextMessage = deleteState.message || restoreState.message || permanentState.message || statusState.message;
    if (nextMessage) setMessage(nextMessage);
  }, [deleteState, restoreState, permanentState, statusState, router]);

  return (
    <div className="flex items-center justify-end gap-1.5">
      {message && <span role="status" className="max-w-[220px] text-right text-[10px] leading-4 text-rose-600">{message}</span>}
      {!category.isDeleted ? (
        <>
          <Link href={`/admin/categories/${category._id}/edit`} aria-label={`Edit ${category.name}`} className="flex size-8 cursor-pointer items-center justify-center rounded-md text-store-muted transition-colors hover:bg-store-primary/10 hover:text-store-primary"><Pencil size={14} /></Link>
          <form action={statusAction}>
            <input type="hidden" name="categoryId" value={category._id} />
            <input type="hidden" name="isActive" value={String(!category.isActive)} />
            <button type="submit" disabled={changing} aria-label={category.isActive ? "Deactivate category" : "Activate category"} className="h-8 cursor-pointer rounded-md border border-store-border px-2 text-[10px] font-semibold text-store-text-secondary hover:bg-store-primary/10 disabled:cursor-not-allowed disabled:opacity-50">
              {changing ? <LoaderCircle size={13} className="animate-spin" /> : category.isActive ? "Deactivate" : "Activate"}
            </button>
          </form>
          <form action={deleteAction} onSubmit={(event) => { if (!window.confirm(`Move "${category.name}" to trash?`)) event.preventDefault(); }}>
            <input type="hidden" name="categoryId" value={category._id} />
            <button type="submit" disabled={deleting} aria-label={`Move ${category.name} to trash`} className="flex size-8 cursor-pointer items-center justify-center rounded-md text-store-muted hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50">{deleting ? <LoaderCircle size={14} className="animate-spin" /> : <Trash2 size={14} />}</button>
          </form>
        </>
      ) : (
        <>
          <form action={restoreAction}>
            <input type="hidden" name="categoryId" value={category._id} />
            <button type="submit" disabled={restoring} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-store-border px-2 text-[10px] font-semibold text-store-primary disabled:opacity-50">{restoring ? <LoaderCircle size={13} className="animate-spin" /> : <RotateCcw size={13} />} Restore</button>
          </form>
          <form action={permanentAction} onSubmit={(event) => { if (!window.confirm(`Permanently delete "${category.name}"? This cannot be undone.`)) event.preventDefault(); }}>
            <input type="hidden" name="categoryId" value={category._id} />
            <button type="submit" disabled={permanentlyDeleting} aria-label={`Permanently delete ${category.name}`} className="flex size-8 cursor-pointer items-center justify-center rounded-md text-rose-600 hover:bg-rose-50 disabled:opacity-50">{permanentlyDeleting ? <LoaderCircle size={14} className="animate-spin" /> : <Trash2 size={14} />}</button>
          </form>
        </>
      )}
    </div>
  );
}

function StatSparkline({ color, fill, path }) {
  return (
    <svg viewBox="0 0 120 38" preserveAspectRatio="none" className="h-10 w-28 shrink-0" aria-hidden="true">
      <path d={`${path} L120 38 L0 38 Z`} fill={fill} />
      <path d={path} fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CategoryStatCard({ label, value, note, icon: Icon, iconClass, color, fill, path }) {
  return (
    <article className="relative flex min-h-[116px] min-w-0 flex-col justify-between overflow-hidden rounded-md border border-store-border bg-store-surface px-4 py-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className={`flex size-11 shrink-0 items-center justify-center rounded-full ${iconClass}`}>
            <Icon size={19} strokeWidth={2.1} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-store-text-secondary">{label}</p>
            <p className="mt-1 text-[23px] font-semibold leading-none tracking-tight tabular-nums text-store-foreground">{value.toLocaleString()}</p>
          </div>
        </div>
      </div>
      <div className="mt-2 flex items-end justify-between gap-2">
        <p className="max-w-[65%] truncate text-[10px] text-store-muted">{note}</p>
        <StatSparkline color={color} fill={fill} path={path} />
      </div>
    </article>
  );
}

function CategoryInsights({ stats }) {
  const cards = [
    { label: "Total Categories", value: stats.total, note: "Across your product catalog", icon: Tags, iconClass: "bg-indigo-100 text-indigo-600", color: "#6366F1", fill: "rgba(99,102,241,0.10)", path: "M0 27 C10 25 12 29 21 25 S34 23 42 26 S53 13 62 18 S75 24 83 16 S98 18 106 8 S114 10 120 3" },
    { label: "Active Categories", value: stats.active, note: "Visible in the storefront", icon: CheckCircle2, iconClass: "bg-emerald-100 text-emerald-600", color: "#10B981", fill: "rgba(16,185,129,0.10)", path: "M0 28 C9 26 14 30 22 24 S35 27 43 21 S54 22 62 16 S76 22 84 13 S97 15 105 8 S114 10 120 3" },
    { label: "Subcategories", value: stats.subcategories, note: `${stats.topLevel.toLocaleString()} parent categories`, icon: GitBranch, iconClass: "bg-violet-100 text-violet-600", color: "#8B5CF6", fill: "rgba(139,92,246,0.10)", path: "M0 29 C10 22 14 26 23 21 S34 25 43 18 S55 22 63 14 S75 19 84 12 S97 15 105 7 S114 9 120 2" },
    { label: "Assigned Products", value: stats.products, note: "Products linked to categories", icon: Package, iconClass: "bg-amber-100 text-amber-600", color: "#F59E0B", fill: "rgba(245,158,11,0.11)", path: "M0 28 C8 25 15 29 23 23 S35 26 43 19 S55 23 63 17 S76 20 84 12 S97 17 105 9 S114 10 120 3" },
  ];

  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Category statistics">
      {cards.map((card) => <CategoryStatCard key={card.label} {...card} />)}
    </section>
  );
}

export default function CategoryManager({ categories }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const searchParams = useSearchParams();
  const router = useRouter();
  const pageSize = 10;
  const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);

  function resetPagination() {
    if (searchParams.has("page")) router.replace("/admin/categories", { scroll: false });
  }

  const activeCategories = useMemo(() => categories.filter((item) => !item.isDeleted), [categories]);
  const roots = useMemo(() => activeCategories.filter((item) => !item.parent), [activeCategories]);
  const parentNames = useMemo(() => new Map(categories.map((item) => [item._id, item.name])), [categories]);

  const visibleCategories = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return categories.filter((item) => {
      const matchesQuery = !normalized || item.name.toLowerCase().includes(normalized) || item.slug.toLowerCase().includes(normalized);
      const matchesStatus = filter === "trash" ? item.isDeleted : !item.isDeleted && (filter === "all" || (filter === "active" ? item.isActive : !item.isActive));
      const matchesLevel = levelFilter === "all" || (levelFilter === "parent" ? !item.parent : Boolean(item.parent));
      return matchesQuery && matchesStatus && matchesLevel;
    });
  }, [categories, query, filter, levelFilter]);

  const stats = useMemo(() => {
    const total = activeCategories.length;
    const active = activeCategories.filter((item) => item.isActive).length;
    const products = activeCategories.reduce((sum, item) => sum + (item.productCount || 0), 0);
    const topLevel = roots.length;
    return { total, active, inactive: total - active, products, topLevel, subcategories: total - topLevel };
  }, [activeCategories, roots]);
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

      <CategoryInsights stats={stats} />

      <section className="mt-3 overflow-hidden rounded-md border border-store-border bg-store-surface">
        <div className="flex flex-col gap-3 border-b border-store-border-muted p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <div>
            <h2 className="text-sm font-semibold text-store-foreground">All categories</h2>
            <p className="mt-0.5 text-[10px] text-store-muted">{visibleCategories.length} results · {stats.active} active</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <label className="flex h-9 min-w-0 items-center gap-2 rounded-md border border-store-border bg-white px-3 focus-within:border-store-primary focus-within:ring-2 focus-within:ring-store-primary/15 sm:w-64">
              <Search size={14} className="shrink-0 text-store-muted" />
              <input type="search" aria-label="Search categories" value={query} onChange={(event) => { setQuery(event.target.value); resetPagination(); }} placeholder="Search categories..." className="min-w-0 flex-1 bg-transparent text-xs text-store-text-secondary outline-none placeholder:text-store-muted" />
              {query && <button type="button" onClick={() => { setQuery(""); resetPagination(); }} aria-label="Clear search" className="cursor-pointer text-store-muted hover:text-store-text-secondary"><X size={13} /></button>}
            </label>
            <div className="relative">
              <select value={filter} onChange={(event) => { setFilter(event.target.value); resetPagination(); }} aria-label="Filter categories" className="h-9 w-full cursor-pointer appearance-none rounded-md border border-store-border bg-white pl-3 pr-8 text-xs font-medium text-store-text-secondary outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/15 sm:w-36">
                <option value="all">All status</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="trash">Trash</option>
              </select>
              <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-store-muted" />
            </div>
            <div className="relative">
              <select value={levelFilter} onChange={(event) => { setLevelFilter(event.target.value); resetPagination(); }} aria-label="Filter category level" className="h-9 w-full cursor-pointer appearance-none rounded-md border border-store-border bg-white pl-3 pr-8 text-xs font-medium text-store-text-secondary outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/15 sm:w-40">
                <option value="all">All levels</option><option value="parent">Parent only</option><option value="child">Subcategories</option>
              </select>
              <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-store-muted" />
            </div>
          </div>
        </div>

        {pageCategories.length ? (
          <div className="overflow-x-auto">
            <table aria-label="Category list" className="w-full min-w-[960px] table-auto border-separate border-spacing-0 text-left">
              <thead className="bg-store-surface-muted">
                <tr className="text-[10px] font-semibold uppercase tracking-wider text-store-muted">
                  <th className="px-4 py-3 whitespace-nowrap">Category</th><th className="px-3 py-3 whitespace-nowrap">Parent category</th><th className="px-3 py-3 text-right whitespace-nowrap">Products</th><th className="px-3 py-3 text-center whitespace-nowrap">Sort order</th><th className="px-3 py-3 whitespace-nowrap">Status</th><th className="w-[150px] px-4 py-3 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-store-border-muted">
                {pageCategories.map((category) => (
                  <tr key={category._id} className="transition-colors hover:bg-store-surface-muted/70 [&>td]:border-b [&>td]:border-store-border-muted last:[&>td]:border-b-0">
                    <td className="px-4 py-3 align-middle">
                      <div className="flex items-center gap-2.5">
                        <CategoryImage image={category.image} name={category.name} isSubcategory={Boolean(category.parent)} />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-store-foreground">{category.parent && <span className="mr-1.5 text-store-muted">↳</span>}{category.name}</p>
                          <p className="mt-0.5 truncate text-[10px] text-store-muted">/{category.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 align-middle text-[11px] text-store-muted">{category.parent ? parentNames.get(category.parent) || "—" : "Top level"}</td>
                    <td className="px-3 py-3 align-middle text-right text-xs font-medium tabular-nums text-store-text-secondary">{(category.productCount || 0).toLocaleString()}</td>
                    <td className="px-3 py-3 align-middle text-center text-xs tabular-nums text-store-muted">{category.sortOrder}</td>
                    <td className="px-3 py-3 align-middle">{category.isDeleted ? <span className="rounded-md bg-rose-50 px-2 py-1 text-[10px] font-semibold text-rose-600">Trash</span> : <StatusBadge active={category.isActive} />}</td>
                    <td className="px-4 py-3 align-middle"><CategoryActions category={category} /></td>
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

      <p className="mt-2 text-[10px] leading-4 text-store-muted">Deactivate a category to hide it without deleting its history. Categories with products or child categories cannot be moved to trash.</p>

    </div>
  );
}
