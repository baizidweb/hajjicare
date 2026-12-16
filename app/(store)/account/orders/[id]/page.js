import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, PackageCheck, ShoppingBag, Truck } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getCustomerOrder } from "@/services/orderService";

export const metadata = {
  title: "Order confirmed | HajjiCare",
  robots: { index: false, follow: false },
};

const money = (value) => `৳${Number(value || 0).toLocaleString("en-BD")}`;

export default async function OrderDetailsPage({ params }) {
  const user = await requireUser();
  const { id } = await params;
  const order = await getCustomerOrder(user._id, id);

  if (!order) notFound();

  return (
    <main className="store-container min-h-screen py-8 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <section className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-5 py-8 text-center sm:px-8">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-700">
            <Check size={28} strokeWidth={2.5} />
          </span>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">Order confirmed</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">Thank you for your order!</h1>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-neutral-600">Your order has been placed successfully. We’ll contact you if we need any delivery details.</p>
          <div className="mx-auto mt-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-white px-4 py-2 text-sm">
            <span className="text-neutral-500">Order number</span>
            <strong className="font-semibold text-neutral-900">{order.orderNumber}</strong>
          </div>
        </section>

        <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className="rounded-lg border border-neutral-200 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-lg bg-neutral-100 text-neutral-700"><PackageCheck size={20} /></span>
              <div>
                <h2 className="font-semibold text-neutral-900">Order summary</h2>
                <p className="mt-0.5 text-xs text-neutral-500">Your items and quantities</p>
              </div>
            </div>

            <div className="mt-5 divide-y divide-neutral-100">
              {order.items.map((item, index) => (
                <div key={index} className="flex gap-3 py-4">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                    {item.image ? <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" /> : <div className="grid size-full place-items-center text-neutral-400"><ShoppingBag size={20} /></div>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-neutral-900">{item.name}</p>
                    <p className="mt-1 text-xs text-neutral-500">SKU {item.sku} · Qty {item.quantity}</p>
                    <p className="mt-1 text-xs text-neutral-500">{money(item.unitPrice)} each</p>
                  </div>
                  <strong className="shrink-0 text-sm">{money(item.lineTotal)}</strong>
                </div>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-3 border-t border-neutral-200 pt-5">
              <Link href="/account/orders" className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-50">View all orders</Link>
              <Link href="/products" className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg bg-[var(--store-primary)] px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90">Continue shopping</Link>
            </div>
          </section>

          <aside className="h-fit rounded-lg border border-neutral-200 bg-white p-5">
            <h2 className="font-semibold text-neutral-900">Delivery details</h2>
            <div className="mt-4 flex items-start gap-3">
              <Truck size={18} className="mt-0.5 shrink-0 text-[var(--store-primary)]" />
              <div className="text-sm leading-6 text-neutral-600">
                <p className="font-medium text-neutral-900">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.phone}</p>
                <p>{order.shippingAddress.address}</p>
                <p>{order.shippingAddress.area}, {order.shippingAddress.city}</p>
                {order.shippingAddress.note ? <p className="mt-2 text-xs text-neutral-500">Note: {order.shippingAddress.note}</p> : null}
              </div>
            </div>

            <div className="mt-5 space-y-3 border-t border-neutral-200 pt-4 text-sm">
              <div className="flex justify-between gap-3"><span className="text-neutral-500">Subtotal</span><span>{money(order.subtotal)}</span></div>
              {order.discount > 0 ? <div className="flex justify-between gap-3 text-emerald-700"><span>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</span><span>−{money(order.discount)}</span></div> : null}
              <div className="flex justify-between gap-3"><span className="text-neutral-500">Delivery</span><span>{money(order.deliveryCharge)}</span></div>
              <div className="flex justify-between gap-3 border-t border-neutral-200 pt-3 text-base font-semibold"><span>Total</span><span>{money(order.total)}</span></div>
            </div>

            <div className="mt-5 rounded-lg bg-neutral-50 p-3 text-xs leading-5 text-neutral-600">
              <p><span className="font-semibold text-neutral-800">Payment:</span> Cash on Delivery</p>
              <p className="mt-1"><span className="font-semibold text-neutral-800">Order status:</span> <span className="capitalize">{order.status}</span></p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
