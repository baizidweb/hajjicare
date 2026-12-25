"use client";

import { useActionState } from "react";
import { PackageCheck, Search } from "lucide-react";
import { trackOrderAction } from "@/actions/customer-actions";

const initialState = { success: false, message: "", order: null };

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(Number(value) || 0);
}

const steps = ["pending", "confirmed", "processing", "shipped", "delivered"];

export default function TrackOrderForm() {
  const [state, formAction, pending] = useActionState(trackOrderAction, initialState);
  const order = state.order;
  const currentStep = steps.indexOf(order?.status);

  return (
    <div className="mx-auto max-w-2xl">
      <form action={formAction} className="rounded-lg border border-store-border bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-md bg-store-background text-store-primary"><PackageCheck size={19} /></span>
          <div>
            <h2 className="text-sm font-semibold text-store-foreground">Find your order</h2>
            <p className="mt-1 text-xs text-store-muted">Enter your order number and checkout phone number.</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-store-text-secondary">Order number</span>
            <input name="orderNumber" required placeholder="HC-..." className="h-11 w-full rounded-md border border-store-border bg-white px-3 text-sm uppercase outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/10" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-store-text-secondary">Mobile number</span>
            <input name="phone" type="tel" required placeholder="01XXXXXXXXX" className="h-11 w-full rounded-md border border-store-border bg-white px-3 text-sm outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/10" />
          </label>
        </div>
        {state.message ? <p role="alert" className="mt-4 text-xs font-medium text-store-danger">{state.message}</p> : null}
        <button disabled={pending} className="mt-5 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-5 text-xs font-semibold text-white hover:bg-brand-deep-green disabled:cursor-not-allowed disabled:opacity-60">
          <Search size={15} /> {pending ? "Checking order..." : "Track order"}
        </button>
      </form>

      {order ? (
        <section className="mt-5 rounded-lg border border-store-border bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-store-muted">Order found</p>
              <h3 className="mt-1 text-base font-bold text-store-primary">{order.orderNumber}</h3>
              <p className="mt-1 text-xs text-store-muted">Placed {order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-BD", { day: "numeric", month: "long", year: "numeric" }) : ""}</p>
            </div>
            <p className="text-sm font-bold text-store-foreground">{formatPrice(order.total)}</p>
          </div>
          {order.status === "cancelled" || order.status === "refunded" ? (
            <p className="mt-5 rounded-md bg-store-background px-3 py-3 text-xs font-semibold capitalize text-store-text-secondary">This order is {order.status}.</p>
          ) : (
            <ol className="mt-6 grid grid-cols-5 gap-1">
              {steps.map((step, index) => {
                const done = currentStep >= index && currentStep !== -1;
                return (
                  <li key={step} className="min-w-0 text-center">
                    <span className={"mx-auto flex size-7 items-center justify-center rounded-full " + (done ? "bg-store-primary text-white" : "bg-store-background text-store-muted")}>
                      {done ? <PackageCheck size={13} /> : <span className="text-[10px]">{index + 1}</span>}
                    </span>
                    <span className={"mt-2 block break-words text-[9px] capitalize sm:text-[10px] " + (done ? "font-semibold text-store-primary" : "text-store-muted")}>{step}</span>
                  </li>
                );
              })}
            </ol>
          )}
          <div className="mt-5 border-t border-store-border pt-4">
            <p className="text-xs font-semibold text-store-foreground">Items in this order</p>
            {order.items.map((item, index) => <div key={index} className="mt-2 flex justify-between gap-3 text-xs text-store-text-secondary"><span>{item.name} × {item.quantity}</span><span>{formatPrice(item.unitPrice * item.quantity)}</span></div>)}
          </div>
        </section>
      ) : null}
    </div>
  );
}
