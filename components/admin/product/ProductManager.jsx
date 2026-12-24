"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  Package,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import {
  deleteProductAction,
  permanentlyDeleteProductAction,
  restoreProductAction,
  setProductStatusAction,
} from "@/actions/product-actions";
import Pagination from "@/components/store/shared/Pagination";

const initialState = { success: false, message: "" };

function StatSparkline({ color, fill, path }) {
  return (
    <svg
      viewBox="0 0 120 38"
      preserveAspectRatio="none"
      className="h-8 w-20 shrink-0"
      aria-hidden="true"
    >
      <path d={path + " L120 38 L0 38 Z"} fill={fill} />
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StatCard({
  label,
  value,
  note,
  icon: Icon,
  iconTone,
  color,
  fill,
  path,
}) {
  return (
    <article className="flex min-h-[98px] min-w-0 flex-col justify-between overflow-hidden rounded-md border border-store-border bg-store-surface px-3.5 py-3">
      <div className="flex items-center gap-3">
        <span
          className={
            "flex size-9 shrink-0 items-center justify-center rounded-full " +
            iconTone
          }
        >
          <Icon size={17} strokeWidth={2.1} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-store-text-secondary">
            {label}
          </p>
          <p className="mt-1 text-[21px] font-semibold leading-none tracking-tight tabular-nums text-store-foreground">
            {Number(value || 0).toLocaleString()}
          </p>
        </div>
      </div>
      <div className="mt-1.5 flex items-end justify-between gap-2">
        <p className="max-w-[65%] truncate text-[10px] text-store-muted">
          {note}
        </p>
        <StatSparkline color={color} fill={fill} path={path} />
      </div>
    </article>
  );
}

function ProductImage({ product }) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = product.images?.[0]?.url;

  useEffect(() => setImageFailed(false), [image]);

  return (
    <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-store-border-muted bg-store-surface-muted text-store-muted">
      {image && !imageFailed ? (
        <img
          src={image}
          alt={product.name}
          className="size-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <Package size={17} aria-hidden="true" />
      )}
    </span>
  );
}

function StatusBadge({ status }) {
  const styles = {
    active: "bg-emerald-50 text-emerald-700",
    draft: "bg-amber-50 text-amber-700",
    archived: "bg-slate-100 text-slate-600",
    trash: "bg-rose-50 text-rose-700",
  };
  const labels = { active: "Active", draft: "Draft", archived: "Archived", trash: "Trash" };

  return (
    <span
      className={
        "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-semibold " +
        (styles[status] || styles.draft)
      }
    >
      <span
        className={
          "size-1.5 rounded-full " +
          (status === "active"
            ? "bg-emerald-500"
            : status === "archived"
              ? "bg-slate-400"
              : status === "trash"
                ? "bg-rose-500"
                : "bg-amber-500")
        }
      />
      {labels[status] || "Draft"}
    </span>
  );
}

function ProductActions({ product }) {
  const [deleteState, deleteAction, deleting] = useActionState(
    deleteProductAction,
    initialState,
  );
  const [statusState, statusAction, changing] = useActionState(
    setProductStatusAction,
    initialState,
  );
  const [restoreState, restoreAction, restoring] = useActionState(restoreProductAction, initialState);
  const [permanentState, permanentAction, permanentlyDeleting] = useActionState(permanentlyDeleteProductAction, initialState);
  const [message, setMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (deleteState.success || statusState.success || restoreState.success || permanentState.success) router.refresh();
    if (deleteState.message) setMessage(deleteState.message);
    if (statusState.message) setMessage(statusState.message);
    if (restoreState.message) setMessage(restoreState.message);
    if (permanentState.message) setMessage(permanentState.message);
  }, [deleteState, statusState, restoreState, permanentState, router]);

  const nextStatus =
    product.status === "active"
      ? "archived"
      : product.status === "archived"
        ? "draft"
        : "active";
  const statusLabel =
    nextStatus === "active"
      ? "Publish"
      : nextStatus === "draft"
        ? "Restore"
        : "Archive";

  return (
    <div className="relative flex items-center justify-end gap-1">
      {message && (
        <span
          role="status"
          className="absolute bottom-full right-0 z-10 mb-1 max-w-[240px] rounded-md bg-white px-2 py-1 text-right text-[10px] leading-4 text-rose-600"
        >
          {message}
        </span>
      )}
      {!product.isDeleted && <Link
        href={"/admin/products/" + product._id + "/edit"}
        aria-label={"Edit " + product.name}
        className="flex size-8 cursor-pointer items-center justify-center rounded-md text-store-muted transition-colors hover:bg-store-primary/10 hover:text-store-primary"
      >
        <Pencil size={14} />
      </Link>}
      {!product.isDeleted && <form action={statusAction}>
        <input type="hidden" name="productId" value={product._id} />
        <input type="hidden" name="status" value={nextStatus} />
        <button
          type="submit"
          disabled={changing}
          aria-label={statusLabel + " " + product.name}
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-store-border px-2 text-[10px] font-semibold text-store-text-secondary transition-colors hover:border-store-primary/30 hover:bg-store-primary/10 hover:text-store-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          {changing ? (
            <LoaderCircle size={12} className="animate-spin" />
          ) : nextStatus === "archived" ? (
            <Archive size={12} />
          ) : (
            <CheckCircle2 size={12} />
          )}
          {statusLabel}
        </button>
      </form>}
      {product.isDeleted ? (
        <>
          <form action={restoreAction}>
            <input type="hidden" name="productId" value={product._id} />
            <button type="submit" disabled={restoring} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-store-border px-2 text-[10px] font-semibold text-store-text-secondary hover:bg-store-surface-muted disabled:cursor-not-allowed disabled:opacity-50">
              {restoring ? <LoaderCircle size={12} className="animate-spin" /> : <CheckCircle2 size={12} />} Restore
            </button>
          </form>
          <form action={permanentAction} onSubmit={(event) => { if (!window.confirm("Permanently delete this product? This cannot be undone.")) event.preventDefault(); }}>
            <input type="hidden" name="productId" value={product._id} />
            <button type="submit" disabled={permanentlyDeleting} aria-label={"Permanently delete " + product.name} className="flex size-8 cursor-pointer items-center justify-center rounded-md text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50">
              {permanentlyDeleting ? <LoaderCircle size={14} className="animate-spin" /> : <Trash2 size={14} />}
            </button>
          </form>
        </>
      ) : (
      <form
        action={deleteAction}
        onSubmit={(event) => {
          if (
            !window.confirm(
              'Move "' + product.name + '" to trash? You can restore it later.',
            )
          )
            event.preventDefault();
        }}
      >
        <input type="hidden" name="productId" value={product._id} />
        <button
          type="submit"
          disabled={deleting}
          aria-label={"Move " + product.name + " to trash"}
          className="flex size-8 cursor-pointer items-center justify-center rounded-md text-store-muted transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {deleting ? (
            <LoaderCircle size={14} className="animate-spin" />
          ) : (
            <Trash2 size={14} />
          )}
        </button>
      </form>)}
    </div>
  );
}

function formatPrice(value) {
  return (
    "৳" +
    Number(value || 0).toLocaleString("en-BD", { maximumFractionDigits: 2 })
  );
}

export default function ProductManager({
  items = [],
  pagination,
  stats,
  filters,
}) {
  const query = filters?.query || "";
  const status = filters?.status || "all";
  const currentPage = pagination?.page || 1;
  const pageCount = pagination?.pages || 0;

  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <header className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-store-foreground sm:text-2xl">
            Products
          </h1>
          <p className="mt-1 text-xs leading-5 text-store-muted">
            Manage product details, pricing, inventory and storefront
            visibility.
          </p>
        </div>
        <Link href="/admin/products/new" className="inline-flex h-9 w-fit cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-3.5 text-xs font-semibold text-white transition-colors hover:bg-brand-deep-green">
          <Plus size={15} /> Add product
        </Link>
      </header>

      <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Product statistics">
        <StatCard label="Total Products" value={stats?.total} note="All products" icon={Package} iconTone="bg-indigo-100 text-indigo-600" color="#6366F1" fill="rgba(99,102,241,0.10)" path="M0 27 C10 25 12 29 21 25 S34 23 42 26 S53 13 62 18 S75 24 83 16 S98 18 106 8 S114 10 120 3" />
        <StatCard label="Active Products" value={stats?.active} note="Visible in the storefront" icon={CheckCircle2} iconTone="bg-emerald-100 text-emerald-600" color="#10B981" fill="rgba(16,185,129,0.10)" path="M0 28 C9 26 14 30 22 24 S35 27 43 21 S54 22 62 16 S76 22 84 13 S97 15 105 8 S114 10 120 3" />
        <StatCard label="Draft Products" value={stats?.drafts} note="Saved but not published" icon={Clock3} iconTone="bg-violet-100 text-violet-600" color="#8B5CF6" fill="rgba(139,92,246,0.10)" path="M0 29 C10 22 14 26 23 21 S34 25 43 18 S55 22 63 14 S75 19 84 12 S97 15 105 7 S114 9 120 2" />
        <StatCard label="Low Stock" value={(stats?.lowStock || 0) + (stats?.outOfStock || 0)} note={(stats?.outOfStock || 0) + " out of stock · custom alert thresholds"} icon={AlertTriangle} iconTone="bg-amber-100 text-amber-600" color="#F59E0B" fill="rgba(245,158,11,0.11)" path="M0 28 C8 25 15 29 23 23 S35 26 43 19 S55 23 63 17 S76 20 84 12 S97 17 105 9 S114 10 120 3" />
      </section>

      <section className="mt-3 overflow-hidden rounded-md border border-store-border bg-store-surface">
        <form
          method="get"
          action="/admin/products"
          className="flex flex-col gap-3 border-b border-store-border-muted px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4"
        >
          <div>
            <h2 className="text-sm font-semibold text-store-foreground">
              {status === "trash" ? "Trash" : "All products"}
            </h2>
            <p className="mt-0.5 text-[10px] text-store-muted">
              Showing {items.length} of {pagination?.total || 0} products
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-row">
            <label className="flex h-9 min-w-0 items-center gap-2 rounded-md border border-store-border bg-white px-3 focus-within:border-store-primary focus-within:ring-2 focus-within:ring-store-primary/15 sm:w-64">
              <Search size={14} className="shrink-0 text-store-muted" />
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search name or SKU..."
                aria-label="Search products by name or SKU"
                className="min-w-0 flex-1 bg-transparent text-xs text-store-text-secondary outline-none placeholder:text-store-muted"
              />
            </label>
            <select
              name="status"
              defaultValue={status}
              aria-label="Filter products by status"
              className="h-9 cursor-pointer rounded-md border border-store-border bg-white px-3 text-xs font-medium text-store-text-secondary outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/15"
            >
              <option value="all">All status</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
              <option value="trash">Trash</option>
            </select>
            <button
              type="submit"
              className="h-9 cursor-pointer rounded-md border border-store-border px-3 text-xs font-semibold text-store-text-secondary transition-colors hover:bg-store-surface-muted"
            >
              Apply
            </button>
            {(query || status !== "all") && (
              <Link
                href="/admin/products"
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-md px-2 text-xs font-semibold text-store-muted hover:text-store-primary"
              >
                Clear
              </Link>
            )}
          </div>
        </form>

        {items.length ? (
          <div className="overflow-x-auto">
            <table aria-label="Product list" className="w-full min-w-[980px] table-auto border-separate border-spacing-0 text-left">
              <thead className="bg-store-surface-muted">
                <tr className="text-[10px] font-semibold uppercase tracking-[0.08em] text-store-muted">
                  <th scope="col" className="px-4 py-3 align-middle whitespace-nowrap">Product</th>
                  <th scope="col" className="px-3 py-3 align-middle whitespace-nowrap">Category / Brand</th>
                  <th scope="col" className="px-3 py-3 text-right align-middle whitespace-nowrap">Price</th>
                  <th scope="col" className="px-3 py-3 text-center align-middle whitespace-nowrap">Stock</th>
                  <th scope="col" className="px-3 py-3 align-middle whitespace-nowrap">Status</th>
                  <th scope="col" className="w-[180px] px-4 py-3 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-store-border-muted">
                {items.map((product) => (
                  <tr
                    key={product._id}
                    className="transition-colors hover:bg-store-surface-muted/70 [&>td]:border-b [&>td]:border-store-border-muted last:[&>td]:border-b-0"
                  >
                    <td className="px-4 py-3 align-middle">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <ProductImage product={product} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="max-w-[260px] truncate text-xs font-semibold text-store-foreground">
                              {product.name}
                            </p>
                            {product.isFeatured && (
                              <Star
                                size={12}
                                className="shrink-0 fill-amber-400 text-amber-500"
                                aria-label="Featured"
                              />
                            )}
                          </div>
                          <p className="mt-0.5 text-[10px] text-store-muted">{product.sku || "No SKU"} · /{product.slug}</p>
                          {(product.isBestSeller || product.isNewArrival) && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {product.isBestSeller && <span className="rounded-sm bg-amber-50 px-1.5 py-0.5 text-[9px] font-semibold text-amber-700">Best seller</span>}
                              {product.isNewArrival && <span className="rounded-sm bg-sky-50 px-1.5 py-0.5 text-[9px] font-semibold text-sky-700">New arrival</span>}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <p className="text-xs text-store-text-secondary">
                        {product.categoryName || "Uncategorized"}
                      </p>
                      <p className="mt-0.5 text-[10px] text-store-muted">
                        {product.brandName || "No brand"}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-right align-middle">
                      <p className="text-xs font-semibold tabular-nums text-store-foreground">
                        {formatPrice(product.price)}
                      </p>
                      {product.compareAtPrice != null && (
                        <p className="mt-0.5 text-[10px] text-store-muted line-through">
                          {formatPrice(product.compareAtPrice)}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center align-middle">
                      <span
                        className={
                          "text-xs font-semibold tabular-nums " +
                          (product.availableStock === 0
                            ? "text-rose-600"
                            : product.availableStock <= (product.lowStockThreshold ?? 5)
                              ? "text-amber-600"
                              : "text-store-text-secondary")
                        }
                      >
                        {Number(product.availableStock ?? product.stock ?? 0).toLocaleString()}
                      </span>
                      <p className="mt-0.5 text-[10px] text-store-muted">
                        {product.stock} on hand · {product.reservedStock || 0} reserved
                      </p>
                      <p className="mt-0.5 text-[10px] text-store-muted">
                        {product.availableStock === 0
                          ? "Out of stock"
                          : product.availableStock <= (product.lowStockThreshold ?? 5)
                            ? "Low stock"
                            : "In stock"}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 align-middle">
                      <StatusBadge status={product.isDeleted ? "trash" : product.status} />
                    </td>
                    <td className="px-4 py-2.5 align-middle">
                      <ProductActions product={product} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center px-5 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-store-primary/10 text-store-primary">
              <Package size={22} />
            </span>
            <h3 className="mt-3 text-sm font-semibold text-store-foreground">
              {query || status !== "all"
                ? "No matching products"
                : "Your products are ready to grow"}
            </h3>
            <p className="mt-1 max-w-sm text-xs leading-5 text-store-muted">
              {query || status !== "all"
                ? "Try another search term or clear the current filters."
                : "Add your first product to start building your storefront."}
            </p>
            {query || status !== "all" ? (
              <Link
                href="/admin/products"
                className="mt-3 text-xs font-semibold text-store-primary hover:underline"
              >
                Clear filters
              </Link>
            ) : (
              <Link
                href="/admin/products/new"
                className="mt-3 inline-flex h-9 items-center gap-2 rounded-md bg-store-primary px-3.5 text-xs font-semibold text-white hover:bg-brand-deep-green"
              >
                <Plus size={14} /> Add product
              </Link>
            )}
          </div>
        )}

        {pageCount > 1 && (
          <div className="flex flex-col gap-2 border-t border-store-border-muted px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-store-muted">
              Page {currentPage} of {pageCount}
            </p>
            <Pagination page={currentPage} totalPages={pageCount} />
          </div>
        )}
      </section>
    </div>
  );
}
