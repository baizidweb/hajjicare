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
    <div className="flex items-center justify-end gap-2">
      <form action={formAction}>
        <input type="hidden" name="orderId" value={orderId} />
        <button disabled={pending} className="inline-flex h-8 cursor-pointer items-center gap-1 whitespace-nowrap rounded-md border border-store-danger/25 px-2.5 text-[11px] font-semibold text-store-danger hover:bg-store-danger/5 disabled:cursor-not-allowed disabled:opacity-50">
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
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[700px] border-separate border-spacing-0 text-left">
        <thead>
          <tr className="text-[10px] font-semibold uppercase tracking-[0.1em] text-store-muted">
            <th scope="col" className="px-3 py-2 font-semibold">Order</th>
            <th scope="col" className="px-3 py-2 font-semibold">Date</th>
            <th scope="col" className="px-3 py-2 font-semibold">Items</th>
            <th scope="col" className="px-3 py-2 font-semibold">Status</th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">Total</th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">Action</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order._id} className="text-xs">
              <td className="whitespace-nowrap px-3 py-3.5">
                <Link href={"/account/orders/" + order.orderNumber} className="inline-flex items-center gap-1 font-bold text-store-primary hover:underline">
                  {order.orderNumber}<ArrowRight size={12} />
                </Link>
              </td>
              <td className="whitespace-nowrap px-3 py-3.5 text-[11px] text-store-muted">
                {order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" }) : "Date unavailable"}
              </td>
              <td className="whitespace-nowrap px-3 py-3.5 text-[11px] text-store-muted">
                {order.items.length} {order.items.length === 1 ? "product" : "products"} · {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
              </td>
              <td className="whitespace-nowrap px-3 py-3.5">
                <span className={"inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold capitalize " + statusClass(order.status)}>{order.status}</span>
              </td>
              <td className="whitespace-nowrap px-3 py-3.5 text-right text-xs font-bold tabular-nums text-store-foreground">{formatPrice(order.total)}</td>
              <td className="whitespace-nowrap px-3 py-3.5 text-right">
                {!compact && ["pending", "confirmed", "processing"].includes(order.status) ? (
                  <CancelOrderButton orderId={order._id} />
                ) : (
                  <Link href={"/account/orders/" + order.orderNumber} className="text-[11px] font-semibold text-store-primary hover:underline">View details</Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
