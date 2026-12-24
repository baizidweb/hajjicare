"use client";

import { useActionState } from "react";
import { AlertTriangle, ArrowDownLeft, ArrowUpRight, Boxes, Package, RefreshCw } from "lucide-react";
import { adjustInventoryAction } from "@/actions/inventory-actions";

const initialState = { success: false, message: "" };

function StatCard({ label, value, note, icon: Icon }) {
  return (
    <article className="rounded-md border border-store-border bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-store-muted">{label}</p>
        <span className="flex size-9 items-center justify-center rounded-md bg-store-background text-store-primary"><Icon size={17} /></span>
      </div>
      <p className="mt-3 text-2xl font-semibold tabular-nums text-store-foreground">{Number(value || 0).toLocaleString()}</p>
      <p className="mt-1 text-[10px] text-store-muted">{note}</p>
    </article>
  );
}

function formatDate(value) {
  return value ? new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "—";
}

export default function InventoryManager({ products, transactions, stats }) {
  const [state, formAction, pending] = useActionState(adjustInventoryAction, initialState);

  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-store-foreground">Inventory</h1>
          <p className="mt-1 text-xs text-store-muted">Track available units, reservations and every stock movement.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md bg-store-background px-3 py-2 text-[10px] font-medium text-store-text-secondary"><RefreshCw size={12} /> Transaction ledger</span>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Products tracked" value={stats.products} note="Non-trashed products" icon={Package} />
        <StatCard label="Reserved units" value={stats.reservedUnits} note="Held for open orders" icon={Boxes} />
        <StatCard label="Low stock" value={stats.lowStock} note="At or below alert threshold" icon={AlertTriangle} />
        <StatCard label="Unavailable" value={stats.outOfStock} note="No available units" icon={ArrowDownLeft} />
      </section>

      <section className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)]">
        <div className="overflow-hidden rounded-md border border-store-border bg-white">
          <div className="border-b border-store-border-muted px-4 py-3">
            <h2 className="text-sm font-semibold text-store-foreground">Stock overview</h2>
            <p className="mt-0.5 text-[10px] text-store-muted">Available = on hand − reserved for orders.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-xs">
              <thead className="bg-store-surface-muted text-[10px] uppercase tracking-wide text-store-muted">
                <tr><th className="px-4 py-3">Product</th><th className="px-3 py-3 text-right">On hand</th><th className="px-3 py-3 text-right">Reserved</th><th className="px-4 py-3 text-right">Available</th></tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id} className="border-t border-store-border-muted">
                    <td className="px-4 py-3"><p className="font-semibold text-store-foreground">{product.name}</p><p className="mt-0.5 text-[10px] text-store-muted">{product.sku || "No SKU"} · {product.status}</p></td>
                    <td className="px-3 py-3 text-right tabular-nums text-store-text-secondary">{product.stock}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-amber-700">{product.reservedStock}</td>
                    <td className={"px-4 py-3 text-right font-semibold tabular-nums " + (product.availableStock === 0 ? "text-rose-600" : product.availableStock <= product.lowStockThreshold ? "text-amber-600" : "text-store-primary")}>{product.availableStock}</td>
                  </tr>
                ))}
                {!products.length && <tr><td colSpan="4" className="px-4 py-10 text-center text-xs text-store-muted">No products to track yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <form action={formAction} className="rounded-md border border-store-border bg-white p-4">
          <h2 className="text-sm font-semibold text-store-foreground">Adjust stock</h2>
          <p className="mt-1 text-[11px] leading-5 text-store-muted">Use a positive number to add stock or a negative number to correct stock. Reserved units cannot be removed.</p>
          <label className="mt-4 block text-xs font-medium text-store-text-secondary">Product</label>
          <select name="productId" required defaultValue="" className="mt-1.5 h-10 w-full rounded-md border border-store-border bg-white px-3 text-xs outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/10">
            <option value="" disabled>Select product</option>
            {products.map((product) => <option key={product._id} value={product._id}>{product.name} · Available {product.availableStock}</option>)}
          </select>
          <label className="mt-3 block text-xs font-medium text-store-text-secondary">Quantity change</label>
          <input name="quantityDelta" type="number" step="1" min="-1000000" max="1000000" required placeholder="e.g. 25 or -2" className="mt-1.5 h-10 w-full rounded-md border border-store-border bg-white px-3 text-xs outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/10" />
          <label className="mt-3 block text-xs font-medium text-store-text-secondary">Reason</label>
          <textarea name="note" rows="3" required minLength="3" maxLength="300" placeholder="Purchase received, stock count correction..." className="mt-1.5 w-full rounded-md border border-store-border bg-white px-3 py-2 text-xs outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/10" />
          {state.message && <p role={state.success ? "status" : "alert"} className={"mt-3 rounded-md p-2.5 text-[11px] " + (state.success ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700")}>{state.message}</p>}
          <button type="submit" disabled={pending || !products.length} className="mt-4 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-4 text-xs font-semibold text-white hover:bg-brand-deep-green disabled:cursor-not-allowed disabled:opacity-50">
            <ArrowUpRight size={14} /> {pending ? "Saving adjustment..." : "Save stock adjustment"}
          </button>
        </form>
      </section>

      <section className="mt-4 overflow-hidden rounded-md border border-store-border bg-white">
        <div className="border-b border-store-border-muted px-4 py-3">
          <h2 className="text-sm font-semibold text-store-foreground">Recent inventory movements</h2>
          <p className="mt-0.5 text-[10px] text-store-muted">Latest 100 recorded stock events.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-xs">
            <thead className="bg-store-surface-muted text-[10px] uppercase tracking-wide text-store-muted">
              <tr><th className="px-4 py-3">Date</th><th className="px-3 py-3">Product</th><th className="px-3 py-3">Movement</th><th className="px-3 py-3 text-right">Qty</th><th className="px-3 py-3 text-right">On hand</th><th className="px-3 py-3 text-right">Reserved</th><th className="px-3 py-3">Reference / reason</th><th className="px-4 py-3">Actor</th></tr>
            </thead>
            <tbody>
              {transactions.map((item) => (
                <tr key={item._id} className="border-t border-store-border-muted">
                  <td className="whitespace-nowrap px-4 py-3 text-[10px] text-store-muted">{formatDate(item.createdAt)}</td>
                  <td className="px-3 py-3"><p className="font-semibold text-store-foreground">{item.productName}</p><p className="text-[10px] text-store-muted">{item.sku}</p></td>
                  <td className="px-3 py-3 capitalize text-store-text-secondary">{item.type}</td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums text-store-foreground">{["reserve", "deduct", "adjustment"].includes(item.type) ? "−" : "+"}{item.quantity}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-store-text-secondary">{item.stockBefore} → {item.stockAfter}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-amber-700">{item.reservedBefore} → {item.reservedAfter}</td>
                  <td className="max-w-[240px] px-3 py-3"><p className="truncate text-store-text-secondary">{item.orderNumber || item.note}</p>{item.orderNumber && <p className="mt-0.5 truncate text-[10px] text-store-muted">{item.note}</p>}</td>
                  <td className="px-4 py-3 text-[10px] text-store-muted">{item.actorName}</td>
                </tr>
              ))}
              {!transactions.length && <tr><td colSpan="8" className="px-4 py-10 text-center text-xs text-store-muted">No inventory movements recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
