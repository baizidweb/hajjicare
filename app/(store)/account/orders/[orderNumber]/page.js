import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, PackageCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getCustomerOrderDetails } from "@/services/customer/account";
import OrderSuccessCleanup from "@/components/store/cart/OrderSuccessCleanup";

export const metadata = { title: "Order details | HajjiCare" };

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(Number(value) || 0);
}

export default async function CustomerOrderDetailsPage({ params, searchParams }) {
  const { orderNumber } = await params;
  const query = await searchParams;
  const justPlaced = query?.placed === "1";
  const user = await getCurrentUser();
  const order = await getCustomerOrderDetails(user._id, orderNumber);
  if (!order) notFound();

  const address = order.shippingAddress || {};
  const timeline = [
    ["pending", "Order placed"],
    ["confirmed", "Order confirmed"],
    ["processing", "Preparing your order"],
    ["shipped", "On the way"],
    ["delivered", "Delivered"],
  ];
  const activeIndex = timeline.findIndex(([status]) => status === order.status);

  return (
    <div className="space-y-4">
      {justPlaced ? (
        <>
          <OrderSuccessCleanup />
          <section role="status" className="rounded-lg border border-store-primary/20 bg-store-primary/[0.04] p-4">
            <p className="text-sm font-semibold text-store-primary">Your order has been placed successfully.</p>
            <p className="mt-1 text-xs leading-5 text-store-text-secondary">Order {order.orderNumber} is confirmed in our system. Keep this number for future reference.</p>
          </section>
        </>
      ) : null}
      <Link href="/account/orders" className="inline-flex items-center gap-1.5 text-xs font-semibold text-store-muted hover:text-store-primary"><ArrowLeft size={14} /> Back to orders</Link>
      <section className="rounded-lg border border-store-border bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-store-muted">Order details</p>
            <h2 className="mt-1 text-lg font-bold text-store-primary">{order.orderNumber}</h2>
            <p className="mt-1 text-xs text-store-muted">Placed {order.createdAt ? new Date(order.createdAt).toLocaleString("en-BD") : "—"}</p>
          </div>
          <span className="rounded-full bg-store-background px-3 py-1.5 text-[11px] font-bold capitalize text-store-primary">{order.status}</span>
        </div>
        {["cancelled", "refunded"].includes(order.status) ? (
          <p className="mt-5 rounded-md bg-store-background p-3 text-xs font-medium capitalize text-store-text-secondary">This order is {order.status}.</p>
        ) : (
          <ol className="mt-6 grid grid-cols-5 gap-2">
            {timeline.map(([status, label], index) => {
              const complete = activeIndex >= index && activeIndex !== -1;
              return <li key={status} className="text-center">
                <span className={"mx-auto flex size-7 items-center justify-center rounded-full " + (complete ? "bg-store-primary text-white" : "bg-store-background text-store-muted")}><PackageCheck size={13} /></span>
                <span className={"mt-2 block text-[9px] leading-4 sm:text-[10px] " + (complete ? "font-semibold text-store-primary" : "text-store-muted")}>{label}</span>
              </li>;
            })}
          </ol>
        )}
      </section>

      <section className="rounded-lg border border-store-border bg-white p-5">
        <h3 className="text-sm font-semibold text-store-foreground">Items ordered</h3>
        <div className="mt-3 divide-y divide-store-border">
          {order.items.map((item, index) => (
            <div key={index} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-store-foreground">{item.name}</p>
                <p className="mt-1 text-[11px] text-store-muted">Qty {item.quantity}{item.sku ? " · SKU " + item.sku : ""}</p>
              </div>
              <p className="shrink-0 text-xs font-semibold tabular-nums text-store-foreground">{formatPrice(item.unitPrice * item.quantity)}</p>
            </div>
          ))}
        </div>
        <div className="mt-2 space-y-2 border-t border-store-border pt-4 text-xs">
          <div className="flex justify-between text-store-text-secondary"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
          <div className="flex justify-between text-store-text-secondary"><span>Delivery fee</span><span>{formatPrice(order.deliveryFee)}</span></div>
          {order.discount ? <div className="flex justify-between text-store-success"><span>Discount</span><span>-{formatPrice(order.discount)}</span></div> : null}
          <div className="flex justify-between pt-2 text-sm font-bold text-store-foreground"><span>Total</span><span>{formatPrice(order.total)}</span></div>
        </div>
      </section>

      <section className="rounded-lg border border-store-border bg-white p-5">
        <div className="flex items-center gap-2"><MapPin size={16} className="text-store-primary" /><h3 className="text-sm font-semibold text-store-foreground">Delivery address</h3></div>
        <p className="mt-3 text-xs font-semibold text-store-foreground">{address.name}</p>
        <p className="mt-1 text-xs text-store-muted">{address.phone}</p>
        <p className="mt-2 text-xs leading-5 text-store-text-secondary">{[address.address, address.area, address.district, address.division].filter(Boolean).join(", ")}</p>
      </section>
      {order.status === "delivered" && order.items.some((item) => item.productSlug) ? (
        <section className="rounded-lg border border-store-border bg-white p-5">
          <h3 className="text-sm font-semibold text-store-foreground">How was your purchase?</h3>
          <p className="mt-1 text-xs text-store-muted">Share your experience with products from this delivered order.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {order.items.filter((item) => item.productSlug).map((item, index) => (
              <Link key={index} href={"/product/" + item.productSlug + "#product-panel-reviews"} className="inline-flex h-9 items-center rounded-md border border-store-primary/25 px-3 text-[11px] font-semibold text-store-primary hover:bg-store-primary/[0.05]">Review {item.name}</Link>
            ))}
          </div>
        </section>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <Link href="/track-order" className="inline-flex h-10 items-center rounded-md bg-store-primary px-4 text-xs font-semibold text-white hover:bg-brand-deep-green">Track this order</Link>
        <Link href="/page/support-center" className="inline-flex h-10 items-center rounded-md border border-store-border bg-white px-4 text-xs font-semibold text-store-text-secondary hover:border-store-primary hover:text-store-primary">Need help?</Link>
      </div>
    </div>
  );
}
