"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Eye, LoaderCircle, Package, Pencil, Plus, RotateCcw, Search, ShieldAlert, Tag, Trash2, X } from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Pagination from "@/components/shared/Pagination";
import BrandForm from "@/components/admin/brands/BrandForm";
import { deleteBrandAction, permanentlyDeleteBrandAction, restoreBrandAction, toggleBrandStatusAction } from "@/actions/brand-actions";

const initialState = { success: false, message: "" };

function StatusBadge({ active }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-semibold ${active ? "bg-store-primary/10 text-store-primary" : "bg-store-surface-muted text-store-muted"}`}>
      <span className={`size-1.5 rounded-full ${active ? "bg-store-primary" : "bg-store-muted"}`} />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function BrandActions({ brand, onEdit }) {
  const [deleteState, deleteAction, deleting] = useActionState(deleteBrandAction, initialState);
  const [restoreState, restoreAction, restoring] = useActionState(restoreBrandAction, initialState);
  const [permanentState, permanentAction, permanentlyDeleting] = useActionState(permanentlyDeleteBrandAction, initialState);
  const [statusState, statusAction, changing] = useActionState(toggleBrandStatusAction, initialState);
  const [message, setMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (deleteState.success || restoreState.success || permanentState.success || statusState.success) router.refresh();
    const nextMessage = deleteState.message || restoreState.message || permanentState.message || statusState.message;
    if (nextMessage) setMessage(nextMessage);
  }, [deleteState, restoreState, permanentState, statusState, router]);

  return (
    <div className="relative flex items-center justify-end gap-1.5">
      {message && <span role="status" className="absolute bottom-full right-0 z-10 mb-1 max-w-[220px] rounded-md bg-white px-2 py-1 text-right text-[10px] leading-4 text-rose-600">{message}</span>}
      {!brand.isDeleted ? (
        <>
          <button type="button" onClick={() => onEdit(brand)} aria-label={`Edit ${brand.name}`} className="flex size-8 cursor-pointer items-center justify-center rounded-md text-store-muted hover:bg-store-primary/10 hover:text-store-primary"><Pencil size={14} /></button>
          <form action={statusAction}>
            <input type="hidden" name="brandId" value={brand._id} />
            <input type="hidden" name="isActive" value={String(!brand.isActive)} />
            <button type="submit" disabled={changing} className="h-8 cursor-pointer rounded-md border border-store-border px-2 text-[10px] font-semibold text-store-text-secondary hover:bg-store-primary/10 disabled:opacity-50">{changing ? <LoaderCircle size={13} className="animate-spin" /> : brand.isActive ? "Deactivate" : "Activate"}</button>
          </form>
          <form action={deleteAction} onSubmit={(event) => { if (!window.confirm(`Move "${brand.name}" to trash?`)) event.preventDefault(); }}>
            <input type="hidden" name="brandId" value={brand._id} />
            <button type="submit" disabled={deleting} aria-label={`Move ${brand.name} to trash`} className="flex size-8 cursor-pointer items-center justify-center rounded-md text-store-muted hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50">{deleting ? <LoaderCircle size={14} className="animate-spin" /> : <Trash2 size={14} />}</button>
          </form>
        </>
      ) : (
        <>
          <form action={restoreAction}>
            <input type="hidden" name="brandId" value={brand._id} />
            <button type="submit" disabled={restoring} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-store-border px-2 text-[10px] font-semibold text-store-primary disabled:opacity-50">{restoring ? <LoaderCircle size={13} className="animate-spin" /> : <RotateCcw size={13} />} Restore</button>
          </form>
          <form action={permanentAction} onSubmit={(event) => { if (!window.confirm(`Permanently delete "${brand.name}"? This cannot be undone.`)) event.preventDefault(); }}>
            <input type="hidden" name="brandId" value={brand._id} />
            <button type="submit" disabled={permanentlyDeleting} aria-label={`Permanently delete ${brand.name}`} className="flex size-8 cursor-pointer items-center justify-center rounded-md text-rose-600 hover:bg-rose-50 disabled:opacity-50">{permanentlyDeleting ? <LoaderCircle size={14} className="animate-spin" /> : <Trash2 size={14} />}</button>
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

function StatCard({ label, value, note, icon: Icon, iconTone, color, fill, path }) {
  return (
    <article className="relative flex min-h-[116px] min-w-0 flex-col justify-between overflow-hidden rounded-md border border-store-border bg-store-surface px-4 py-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className={`flex size-11 shrink-0 items-center justify-center rounded-full ${iconTone}`}>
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

function BrandLogo({ logo, name }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showLogo = logo && !imageFailed;

  return (
    <span className={`flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-store-border-muted ${showLogo ? "bg-white" : "bg-store-primary/10 text-store-primary"}`}>
      {showLogo ? (
        <img src={logo} alt={name} className="size-full object-contain p-1" onError={() => setImageFailed(true)} />
      ) : (
        <Tag size={16} aria-hidden="true" />
      )}
    </span>
  );
}

export default function BrandManager({ brands }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const searchParams = useSearchParams();
  const router = useRouter();
  const pageSize = 10;
  const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);

  useEffect(() => {
    if (searchParams.get("action") === "create") {
      setEditingBrand(null);
      setFormOpen(true);
    }
  }, [searchParams]);

  const visibleBrands = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return brands.filter((brand) => {
      const matchesQuery = !normalized || brand.name.toLowerCase().includes(normalized) || brand.slug.toLowerCase().includes(normalized);
      const matchesStatus = filter === "trash" ? brand.isDeleted : !brand.isDeleted && (filter === "all" || (filter === "active" ? brand.isActive : !brand.isActive));
      return matchesQuery && matchesStatus;
    });
  }, [brands, query, filter]);

  const activeBrands = brands.filter((brand) => !brand.isDeleted);
  const activeCount = activeBrands.filter((brand) => brand.isActive).length;
  const inactiveCount = activeBrands.length - activeCount;
  const productCount = activeBrands.reduce((sum, brand) => sum + (brand.productCount || 0), 0);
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

  function closeForm() {
    setFormOpen(false);
    setEditingBrand(null);
    if (searchParams.has("action")) router.replace("/admin/brands", { scroll: false });
  }

  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <AdminPageHeader
        title="Brands"
        description="Manage product brands, logos and storefront visibility."
        action={<button type="button" onClick={openCreate} className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-3.5 text-xs font-semibold text-white transition-colors hover:bg-brand-deep-green"><Plus size={15} /> Add brand</button>}
      />

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Brand statistics">
        <StatCard label="Total Brands" value={activeBrands.length} note="Brands in your product catalog" icon={Tag} iconTone="bg-indigo-100 text-indigo-600" color="#6366F1" fill="rgba(99,102,241,0.10)" path="M0 27 C10 25 12 29 21 25 S34 23 42 26 S53 13 62 18 S75 24 83 16 S98 18 106 8 S114 10 120 3" />
        <StatCard label="Active Brands" value={activeCount} note="Visible in storefront browsing" icon={CheckCircle2} iconTone="bg-emerald-100 text-emerald-600" color="#10B981" fill="rgba(16,185,129,0.10)" path="M0 28 C9 26 14 30 22 24 S35 27 43 21 S54 22 62 16 S76 22 84 13 S97 15 105 8 S114 10 120 3" />
        <StatCard label="Inactive Brands" value={inactiveCount} note="Hidden from storefront browsing" icon={ShieldAlert} iconTone="bg-violet-100 text-violet-600" color="#8B5CF6" fill="rgba(139,92,246,0.10)" path="M0 29 C10 22 14 26 23 21 S34 25 43 18 S55 22 63 14 S75 19 84 12 S97 15 105 7 S114 9 120 2" />
        <StatCard label="Assigned Products" value={productCount} note="Products linked to brands" icon={Package} iconTone="bg-amber-100 text-amber-600" color="#F59E0B" fill="rgba(245,158,11,0.11)" path="M0 28 C8 25 15 29 23 23 S35 26 43 19 S55 23 63 17 S76 20 84 12 S97 17 105 9 S114 10 120 3" />
      </section>

      <section className="mt-3 overflow-hidden rounded-md border border-store-border bg-store-surface">
        <div className="flex flex-col gap-3 border-b border-store-border-muted p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <div>
            <h2 className="text-sm font-semibold text-store-foreground">All brands</h2>
            <p className="mt-0.5 text-[10px] text-store-muted">Showing {visibleBrands.length} of {brands.length} brands</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="flex h-9 min-w-0 items-center gap-2 rounded-md border border-store-border bg-white px-3 focus-within:border-store-primary focus-within:ring-2 focus-within:ring-store-primary/15 sm:w-64">
              <Search size={14} className="shrink-0 text-store-muted" />
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search brands..." aria-label="Search brands by name or slug" className="min-w-0 flex-1 bg-transparent text-xs text-store-text-secondary outline-none placeholder:text-store-muted" />
              {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="cursor-pointer text-store-muted hover:text-store-text-secondary"><X size={13} /></button>}
            </label>
            <select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter brands" className="h-9 cursor-pointer rounded-md border border-store-border bg-white px-3 text-xs font-medium text-store-text-secondary outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/15">
              <option value="all">All status</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="trash">Trash</option>
            </select>
          </div>
        </div>

        {pageBrands.length ? (
          <div className="overflow-x-auto">
            <table aria-label="Brand list" className="w-full min-w-[800px] table-auto border-separate border-spacing-0 text-left">
              <thead className="bg-store-surface-muted">
                <tr className="text-[10px] font-semibold uppercase tracking-wider text-store-muted">
                  <th className="px-4 py-3 whitespace-nowrap">Brand</th><th className="px-3 py-3 text-right whitespace-nowrap">Products</th><th className="px-3 py-3 whitespace-nowrap">Status</th><th className="w-[150px] px-4 py-3 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-store-border-muted">
                {pageBrands.map((brand) => (
                  <tr key={brand._id} className="transition-colors hover:bg-store-surface-muted/70 [&>td]:border-b [&>td]:border-store-border-muted last:[&>td]:border-b-0">
                    <td className="px-4 py-3 align-middle">
                      <div className="flex items-center gap-2.5">
                        <BrandLogo logo={brand.logo} name={brand.name} />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-store-foreground">{brand.name}</p>
                          <p className="mt-0.5 truncate text-[10px] text-store-muted">/{brand.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 align-middle text-right text-xs font-medium tabular-nums text-store-text-secondary">{(brand.productCount || 0).toLocaleString()}</td>
                    <td className="px-3 py-3 align-middle">{brand.isDeleted ? <span className="rounded-md bg-rose-50 px-2 py-1 text-[10px] font-semibold text-rose-600">Trash</span> : <StatusBadge active={brand.isActive} />}</td>
                    <td className="px-4 py-3 align-middle"><BrandActions brand={brand} onEdit={openEdit} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex min-h-[220px] flex-col items-center justify-center px-5 py-9 text-center">
            <span className="flex size-11 items-center justify-center rounded-md bg-store-surface-muted text-store-muted"><Tag size={20} /></span>
            <h3 className="mt-3 text-sm font-semibold text-store-text-secondary">{brands.length ? "No matching brands" : "Your brand catalog starts here"}</h3>
            <p className="mt-1 max-w-sm text-xs leading-5 text-store-muted">{brands.length ? "Try another search or status filter." : "Create your first brand to organize products and storefront browsing."}</p>
            {!brands.length && <button type="button" onClick={openCreate} className="mt-3 inline-flex h-9 cursor-pointer items-center gap-2 rounded-md bg-store-primary px-3.5 text-xs font-semibold text-white hover:bg-brand-deep-green"><Plus size={14} /> Create brand</button>}
          </div>
        )}
        <Pagination page={activePage} totalPages={pageCount} className="px-4 py-3" />
      </section>

      <p className="mt-2 text-[10px] leading-4 text-store-muted">Deactivate a brand to hide it from storefront browsing. Brands assigned to products cannot be moved to trash.</p>

      {formOpen && <BrandForm brand={editingBrand} onClose={closeForm} />}
    </div>
  );
}
