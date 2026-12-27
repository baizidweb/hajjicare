"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowRight, Package, XCircle } from "lucide-react";
import { cancelCustomerOrderAction } from "@/actions/customer-actions";

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function statusClass(status) {
  const styles = {
    pending: "bg-warning/10 text-warning",
    confirmed: "bg-info/10 text-info",
    processing: "bg-primary-subtle text-primary",
    shipped: "bg-accent/20 text-secondary",
    delivered: "bg-success/10 text-success",
    cancelled: "bg-danger/10 text-danger",
    refunded: "bg-background-secondary text-muted",
  };
  return styles[status] || "bg-background-secondary text-muted";
}

function CancelOrderButton({ orderId }) {
  const [state, formAction, pending] = useActionState(cancelCustomerOrderAction, { success: false, message: "" });

  return (
    <div className="flex items-center justify-end gap-3">
      <form action={formAction}>
        <input type="hidden" name="orderId" value={orderId} />
        <button
          disabled={pending}
          className="inline-flex min-h-9 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border border-danger/30 px-3 text-small font-semibold text-danger transition-colors hover:bg-danger/5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <XCircle size={15} /> {pending ? "Cancelling..." : "Cancel order"}
        </button>
      </form>
      {state.message ? <span role="status" className="text-small text-danger">{state.message}</span> : null}
    </div>
  );
}

export function OrderList({ orders, compact = false }) {
  if (!orders.length) {
    return (
      <div className="rounded-md border border-dashed border-border bg-surface px-5 py-12 text-center">
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-md bg-primary-subtle text-primary">
          <Package size={23} />
        </span>
        <h3 className="mt-4 text-body font-semibold text-foreground">No orders yet</h3>
        <p className="mt-2 text-small text-muted">Your purchases will appear here once you place an order.</p>
        <Link href="/shop" className="mt-5 inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-small font-semibold text-primary-foreground transition-colors hover:bg-primary-hover">
          Explore products
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-max border-separate border-spacing-0 text-left">
        <thead>
          <tr className="text-small font-semibold text-muted">
            <th scope="col" className="px-3 py-3 font-semibold">Order</th>
            <th scope="col" className="px-3 py-3 font-semibold">Date</th>
            <th scope="col" className="px-3 py-3 font-semibold">Items</th>
            <th scope="col" className="px-3 py-3 font-semibold">Status</th>
            <th scope="col" className="px-3 py-3 text-right font-semibold">Total</th>
            <th scope="col" className="px-3 py-3 text-right font-semibold">Action</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order._id} className="text-small">
              <td className="whitespace-nowrap px-3 py-4">
                <Link href={"/account/orders/" + order.orderNumber} className="inline-flex items-center gap-2 font-semibold text-primary hover:underline">
                  {order.orderNumber}<ArrowRight size={15} />
                </Link>
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-muted">
                {order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" }) : "Date unavailable"}
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-secondary">
                {order.items.length} {order.items.length === 1 ? "product" : "products"} · {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
              </td>
              <td className="whitespace-nowrap px-3 py-4">
                <span className={["inline-flex rounded-md px-3 py-1 text-small font-semibold capitalize", statusClass(order.status)].join(" ")}>
                  {order.status}
                </span>
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-right font-semibold tabular-nums text-foreground">{formatPrice(order.total)}</td>
              <td className="whitespace-nowrap px-3 py-4 text-right">
                {!compact && ["pending", "confirmed", "processing"].includes(order.status) ? (
                  <CancelOrderButton orderId={order._id} />
                ) : (
                  <Link href={"/account/orders/" + order.orderNumber} className="font-semibold text-primary hover:underline">View details</Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
