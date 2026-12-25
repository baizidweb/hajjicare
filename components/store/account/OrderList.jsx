"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowRight, Package, XCircle } from "lucide-react";
import { cancelCustomerOrderAction } from "@/actions/customer-actions";

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(Number(value) || 0);
}

function statusClass(status) {
  const styles = {
    pending: "bg-amber-50 text-amber-700",
    confirmed: "bg-sky-50 text-sky-700",
    processing: "bg-indigo-50 text-indigo-700",
    shipped: "bg-violet-50 text-violet-700",
    delivered: "bg-emerald-50 text-emerald-700",
    cancelled: "bg-rose-50 text-rose-700",
    refunded: "bg-store-background text-store-muted",
  };
  return styles[status] || "bg-store-background text-store-muted";
}

function CancelOrderButton({ orderId }) {
  const [state, formAction, pending] = useActionState(cancelCustomerOrderAction, { success: false, message: "" });
  return (
    <div className="flex flex-wrap items-center gap-2">
      <form action={formAction}>
        <input type="hidden" name="orderId" value={orderId} />
        <button disabled={pending} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-store-danger/25 px-2.5 text-[11px] font-semibold text-store-danger hover:bg-store-danger/5 disabled:cursor-not-allowed disabled:opacity-50">
          <XCircle size={13} /> {pending ? "Cancelling..." : "Cancel order"}
        </button>
      </form>
      {state.message ? <span role="status" className="text-[11px] text-store-danger">{state.message}</span> : null}
    </div>
  );
}

export function OrderList({ orders, compact = false }) {
  if (!orders.length) {
    return (
      <div className="rounded-lg border border-dashed border-store-border bg-white px-5 py-12 text-center">
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-store-background text-store-primary"><Package size={21} /></span>
        <h3 className="mt-3 text-sm font-semibold text-store-foreground">No orders yet</h3>
        <p className="mt-1 text-xs text-store-muted">Your purchases will appear here once you place an order.</p>
        <Link href="/shop" className="mt-4 inline-flex h-9 items-center rounded-md bg-store-primary px-4 text-xs font-semibold text-white hover:bg-brand-deep-green">Explore products</Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <article key={order._id} className="rounded-lg border border-store-border bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-store-muted">Order number</p>
              <Link href={"/account/orders/" + order.orderNumber} className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-store-primary hover:underline">{order.orderNumber}<ArrowRight size={13} /></Link>
              <p className="mt-1 text-[11px] text-store-muted">{order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" }) : "Date unavailable"}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={"rounded-full px-2.5 py-1 text-[10px] font-bold capitalize " + statusClass(order.status)}>{order.status}</span>
              <p className="text-sm font-bold tabular-nums text-store-foreground">{formatPrice(order.total)}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-store-border pt-3">
            <p className="text-xs text-store-muted">{order.items.length} {order.items.length === 1 ? "product" : "products"} · {order.items.reduce((sum, item) => sum + item.quantity, 0)} items</p>
            <div className="flex flex-wrap items-center gap-3">
              {!compact && ["pending", "confirmed", "processing"].includes(order.status) ? <CancelOrderButton orderId={order._id} /> : null}
              <Link href={"/account/orders/" + order.orderNumber} className="text-xs font-semibold text-store-primary hover:underline">View details</Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
