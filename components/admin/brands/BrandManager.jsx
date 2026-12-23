"use client";
import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, LoaderCircle, Pencil, Plus, Search, Tag, Trash2, X } from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Pagination from "@/components/store/shared/Pagination";
import BrandForm from "@/components/admin/brands/BrandForm";
import { deleteBrandAction, toggleBrandStatusAction } from "@/actions/brand-actions";

const initialState = { success: false, message: "" };

function StatusBadge({ active }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-semibold ${active ? "bg-store-primary/10 text-store-primary" : "bg-store-surface-muted text-store-muted"}`}><span className={`size-1.5 rounded-md ${active ? "bg-store-primary" : "bg-store-muted"}`} />{active ? "Active" : "Inactive"}</span>;
}

function BrandActions({ brand, onEdit }) {
  const [deleteState, deleteAction, deleting] = useActionState(deleteBrandAction, initialState);
  const [statusState, statusAction, changing] = useActionState(toggleBrandStatusAction, initialState);
  const [message, setMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (deleteState.success || statusState.success) router.refresh();
    if (deleteState.message) setMessage(deleteState.message);
    if (statusState.message) setMessage(statusState.message);
  }, [deleteState, statusState, router]);

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <button type="button" onClick={() => onEdit(brand)} aria-label={"Edit " + brand.name} className="flex size-9 cursor-pointer items-center justify-center rounded-md text-store-muted transition-colors hover:bg-store-primary/10 hover:text-store-primary"><Pencil size={15} /></button>
      <form action={statusAction}>
        <input type="hidden" name="brandId" value={brand._id} />
        <input type="hidden" name="isActive" value={String(!brand.isActive)} />
        <button type="submit" disabled={changing} className="h-9 cursor-pointer rounded-md border border-store-border px-2.5 text-[10px] font-semibold text-store-text-secondary transition-colors hover:border-store-primary/30 hover:bg-store-primary/10 hover:text-store-primary disabled:cursor-not-allowed disabled:opacity-50">{changing ? "..." : brand.isActive ? "Deactivate" : "Activate"}</button>
      </form>
      <form action={deleteAction} onSubmit={(event) => { if (!window.confirm("Delete " + brand.name + "? This cannot be undone.")) event.preventDefault(); }}>
        <input type="hidden" name="brandId" value={brand._id} />
        <button type="submit" disabled={deleting} aria-label={"Delete " + brand.name} className="flex size-9 cursor-pointer items-center justify-center rounded-md text-store-muted transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50">{deleting ? <LoaderCircle size={15} className="animate-spin" /> : <Trash2 size={15} />}</button>
      </form>
      {message && <span role="status" className="w-full text-right text-[10px] text-rose-600">{message}</span>}
    </div>
  );
}

export default function BrandManager({ brands }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const searchParams = useSearchParams();
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  useEffect(() => {
    if (searchParams.get("action") === "create") {
      setEditingBrand(null);
      setFormOpen(true);
    }
  }, [searchParams]);

  const pageSize = 10;
  const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);

  const visibleBrands = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return brands.filter((brand) => {
      const matchesQuery = !normalized || brand.name.toLowerCase().includes(normalized) || brand.slug.toLowerCase().includes(normalized);
      const matchesStatus = filter === "all" || (filter === "active" ? brand.isActive : !brand.isActive);
      return matchesQuery && matchesStatus;
    });
  }, [brands, query, filter]);

  const activeCount = brands.filter((brand) => brand.isActive).length;
  const productCount = brands.reduce((sum, brand) => sum + brand.productCount, 0);
  const pageCount = Math.ceil(visibleBrands.length / pageSize);
  const activePage = Math.min(currentPage, Math.max(1, pageCount));
  const pageBrands = visibleBrands.slice((activePage - 1) * pageSize, activePage * pageSize);

  function openCreate() {
    setEditingBrand(null);
    setFormOpen(true);
  }

  function openEdit(brand) {
    setEditingBrand(brand);
    setFormOpen(true);
  }


  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <AdminPageHeader title="Brands" description="Manage product brands and storefront visibility." action={<button type="button" onClick={openCreate} className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-4 text-xs font-semibold text-white transition-colors hover:bg-brand-deep-green"><Plus size={16} /> Add brand</button>} />
      <section className="mt-3 grid gap-2.5 sm:grid-cols-3">
        <article className="rounded-md border border-blue-200/70 bg-blue-50/55 p-3.5"><p className="text-xs font-medium text-store-text-secondary">Total brands</p><p className="mt-1.5 text-2xl font-semibold tabular-nums text-store-foreground">{brands.length.toLocaleString()}</p><p className="mt-1 text-[10px] text-store-muted">Brands in your catalog</p></article>
        <article className="rounded-md border border-emerald-200/70 bg-emerald-50/55 p-3.5"><p className="text-xs font-medium text-store-text-secondary">Active brands</p><p className="mt-1.5 text-2xl font-semibold tabular-nums text-store-foreground">{activeCount.toLocaleString()}</p><p className="mt-1 text-[10px] text-store-muted">Visible in the storefront</p></article>
        <article className="rounded-md border border-amber-200/70 bg-amber-50/55 p-3.5"><p className="text-xs font-medium text-store-text-secondary">Assigned products</p><p className="mt-1.5 text-2xl font-semibold tabular-nums text-store-foreground">{productCount.toLocaleString()}</p><p className="mt-1 text-[10px] text-store-muted">Products linked to brands</p></article>
      </section>
      <section className="mt-4 overflow-hidden rounded-md border border-store-border bg-store-surface">
        <div className="flex flex-col gap-3 border-b border-store-border-muted p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div><h2 className="text-sm font-semibold text-store-foreground">All brands</h2><p className="mt-1 text-[11px] text-store-muted">Showing <span className="font-semibold text-store-text-secondary">{visibleBrands.length}</span> of {brands.length} brands · {activeCount} active</p></div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="flex h-10 min-w-0 items-center gap-2 rounded-md border border-store-border bg-white px-3 focus-within:border-store-primary focus-within:ring-2 focus-within:ring-store-primary/15 sm:w-64"><Search size={15} className="shrink-0 text-store-muted" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name or slug..." aria-label="Search brands" className="min-w-0 flex-1 bg-transparent text-xs text-store-text-secondary outline-none placeholder:text-store-muted" />{query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="cursor-pointer text-store-muted hover:text-store-text-secondary"><X size={14} /></button>}</label>
            <select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter brands" className="h-10 cursor-pointer rounded-md border border-store-border bg-white px-3 text-xs font-medium text-store-text-secondary outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/15"><option value="all">All status</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
          </div>
        </div>
        {pageBrands.length ? <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left"><thead className="bg-store-surface-muted"><tr className="text-[10px] font-semibold uppercase tracking-[0.12em] text-store-muted"><th className="px-5 py-3">Brand</th><th className="px-4 py-3">Products</th><th className="px-4 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-store-border-muted">{pageBrands.map((brand) => <tr key={brand._id} className="transition-colors hover:bg-store-surface-muted"><td className="px-5 py-3.5"><div className="flex items-center gap-3"><span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-store-primary/10 text-store-primary">{brand.logo ? <img src={brand.logo} alt="" className="size-full object-contain" /> : <Tag size={16} />}</span><div className="min-w-0"><p className="truncate text-xs font-semibold text-store-foreground">{brand.name}</p><p className="mt-0.5 truncate text-[10px] text-store-muted">/{brand.slug}</p></div></div></td><td className="px-4 py-3.5 text-xs font-medium tabular-nums text-store-text-secondary">{brand.productCount.toLocaleString()}</td><td className="px-4 py-3.5"><StatusBadge active={brand.isActive} /></td><td className="px-5 py-3.5"><BrandActions brand={brand} onEdit={openEdit} /></td></tr>)}</tbody></table></div> : <div className="flex min-h-[240px] flex-col items-center justify-center px-5 py-10 text-center"><span className="flex size-12 items-center justify-center rounded-md bg-store-surface-muted text-store-muted"><Tag size={21} /></span><h3 className="mt-3 text-sm font-semibold text-store-text-secondary">{brands.length ? "No matching brands" : "Your brand catalog starts here"}</h3><p className="mt-1 max-w-sm text-xs leading-5 text-store-muted">{brands.length ? "Try a different search or status filter." : "Create your first brand to organize products and storefront browsing."}</p>{!brands.length && <button type="button" onClick={openCreate} className="mt-4 inline-flex h-9 cursor-pointer items-center gap-2 rounded-md bg-store-primary px-3.5 text-xs font-semibold text-white hover:bg-brand-deep-green"><Plus size={14} /> Create first brand</button>}</div>}
        <Pagination page={activePage} totalPages={pageCount} className="px-4 py-4" />
      </section>
      <p className="mt-3 text-[10px] leading-5 text-store-muted">Tip: Deactivate a brand to hide it from storefront browsing. Brands assigned to products cannot be deleted.</p>
      {formOpen && <BrandForm brand={editingBrand} onClose={() => {
        setFormOpen(false);
        setEditingBrand(null);
        if (searchParams.has("action")) router.replace("/admin/brands", { scroll: false });
      }} />}
    </div>
  );
}
