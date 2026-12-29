"use client";

import { useActionState } from "react";
import { AlertTriangle, ArrowDownLeft, ArrowUpRight, Boxes, Package, RefreshCw } from "lucide-react";
import { adjustInventoryAction } from "@/actions/inventory-actions";
import Input from "@/components/shared/form/Input";
import Select from "@/components/shared/form/Select";
import Textarea from "@/components/shared/form/Textarea";

const initialState = { success: false, message: "" };

function StatCard({ label, value, note, icon: Icon }) {
  return (
    <article className="rounded-md border border-border bg-surface p-4">
      <div className="flex items-center justify-between">
        <p className="text-small font-medium text-muted">{label}</p>
        <span className="flex size-9 items-center justify-center rounded-md bg-background text-primary"><Icon size={17} /></span>
      </div>
      <p className="mt-3 text-2xl font-semibold tabular-nums text-foreground">{Number(value || 0).toLocaleString()}</p>
      <p className="mt-1 text-small text-muted">{note}</p>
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
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Inventory</h1>
          <p className="mt-1 text-small text-muted">Track available units, reservations and every stock movement.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md bg-background px-3 py-2 text-small font-medium text-secondary"><RefreshCw size={12} /> Transaction ledger</span>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Products tracked" value={stats.products} note="Non-trashed products" icon={Package} />
        <StatCard label="Reserved units" value={stats.reservedUnits} note="Held for open orders" icon={Boxes} />
        <StatCard label="Low stock" value={stats.lowStock} note="At or below alert threshold" icon={AlertTriangle} />
        <StatCard label="Unavailable" value={stats.outOfStock} note="No available units" icon={ArrowDownLeft} />
      </section>

      <section className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)]">
        <div className="overflow-hidden rounded-md border border-border bg-surface">
          <div className="border-b border-border-muted px-4 py-3">
            <h2 className="text-sm font-semibold text-foreground">Stock overview</h2>
            <p className="mt-0.5 text-small text-muted">Available = on hand − reserved for orders.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-small">
              <thead className="bg-surface-muted text-small uppercase tracking-wide text-muted">
                <tr><th className="px-4 py-3">Product</th><th className="px-3 py-3 text-right">On hand</th><th className="px-3 py-3 text-right">Reserved</th><th className="px-4 py-3 text-right">Available</th></tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id} className="border-t border-border-muted">
                    <td className="px-4 py-3"><p className="font-semibold text-foreground">{product.name}</p><p className="mt-0.5 text-small text-muted">{product.sku || "No SKU"} · {product.status}</p></td>
                    <td className="px-3 py-3 text-right tabular-nums text-secondary">{product.stock}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-warning">{product.reservedStock}</td>
                    <td className={"px-4 py-3 text-right font-semibold tabular-nums " + (product.availableStock === 0 ? "text-danger" : product.availableStock <= product.lowStockThreshold ? "text-warning" : "text-primary")}>{product.availableStock}</td>
                  </tr>
                ))}
                {!products.length && <tr><td colSpan="4" className="px-4 py-10 text-center text-small text-muted">No products to track yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <form action={formAction} className="rounded-md border border-border bg-surface p-4">
          <h2 className="text-sm font-semibold text-foreground">Adjust stock</h2>
          <p className="mt-1 text-small leading-5 text-muted">Use a positive number to add stock or a negative number to correct stock. Reserved units cannot be removed.</p>
          <label className="mt-4 block text-small font-medium text-secondary">Product</label>
          <Select name="productId" required defaultValue="" className="mt-1.5 h-10 w-full rounded-md border border-border bg-surface px-3 text-small outline-none focus:border-primary focus:ring-2 focus:ring-primary-subtle">
            <option value="" disabled>Select product</option>
            {products.map((product) => <option key={product._id} value={product._id}>{product.name} · Available {product.availableStock}</option>)}
          </Select>
          <label className="mt-3 block text-small font-medium text-secondary">Quantity change</label>
          <Input name="quantityDelta" type="number" step="1" min="-1000000" max="1000000" required placeholder="e.g. 25 or -2" className="mt-1.5 h-10 w-full rounded-md border border-border bg-surface px-3 text-small outline-none focus:border-primary focus:ring-2 focus:ring-primary-subtle" />
          <label className="mt-3 block text-small font-medium text-secondary">Reason</label>
          <Textarea name="note" rows="3" required minLength="3" maxLength="300" placeholder="Purchase received, stock count correction..." className="mt-1.5 w-full rounded-md border border-border bg-surface px-3 py-2 text-small outline-none focus:border-primary focus:ring-2 focus:ring-primary-subtle" />
          {state.message && <p role={state.success ? "status" : "alert"} className={"mt-3 rounded-md p-2.5 text-small " + (state.success ? "bg-success/10 text-success" : "bg-danger/10 text-danger")}>{state.message}</p>}
          <button type="submit" disabled={pending || !products.length} className="mt-4 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-4 text-small font-semibold text-inverse hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50">
            <ArrowUpRight size={14} /> {pending ? "Saving adjustment..." : "Save stock adjustment"}
          </button>
        </form>
      </section>

      <section className="mt-4 overflow-hidden rounded-md border border-border bg-surface">
        <div className="border-b border-border-muted px-4 py-3">
          <h2 className="text-sm font-semibold text-foreground">Recent inventory movements</h2>
          <p className="mt-0.5 text-small text-muted">Latest 100 recorded stock events.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-small">
            <thead className="bg-surface-muted text-small uppercase tracking-wide text-muted">
              <tr><th className="px-4 py-3">Date</th><th className="px-3 py-3">Product</th><th className="px-3 py-3">Movement</th><th className="px-3 py-3 text-right">Qty</th><th className="px-3 py-3 text-right">On hand</th><th className="px-3 py-3 text-right">Reserved</th><th className="px-3 py-3">Reference / reason</th><th className="px-4 py-3">Actor</th></tr>
            </thead>
            <tbody>
              {transactions.map((item) => (
                <tr key={item._id} className="border-t border-border-muted">
                  <td className="whitespace-nowrap px-4 py-3 text-small text-muted">{formatDate(item.createdAt)}</td>
                  <td className="px-3 py-3"><p className="font-semibold text-foreground">{item.productName}</p><p className="text-small text-muted">{item.sku}</p></td>
                  <td className="px-3 py-3 capitalize text-secondary">{item.type}</td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums text-foreground">{["reserve", "deduct", "adjustment"].includes(item.type) ? "−" : "+"}{item.quantity}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-secondary">{item.stockBefore} → {item.stockAfter}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-warning">{item.reservedBefore} → {item.reservedAfter}</td>
                  <td className="max-w-[240px] px-3 py-3"><p className="truncate text-secondary">{item.orderNumber || item.note}</p>{item.orderNumber && <p className="mt-0.5 truncate text-small text-muted">{item.note}</p>}</td>
                  <td className="px-4 py-3 text-small text-muted">{item.actorName}</td>
                </tr>
              ))}
              {!transactions.length && <tr><td colSpan="8" className="px-4 py-10 text-center text-small text-muted">No inventory movements recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
