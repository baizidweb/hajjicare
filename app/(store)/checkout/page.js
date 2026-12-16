import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Truck, CreditCard, ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getUserCart } from "@/services/cartService";
import { placeOrderAction } from "@/actions/storeActions";

export const metadata = {
  title: "Checkout | HajjiCare",
  robots: { index: false, follow: false },
};

const money = (value) => `৳${Number(value || 0).toLocaleString("en-BD")}`;

export default async function CheckoutPage({ searchParams }) {
  const params = await searchParams;
  const user = await requireUser();
  const cart = await getUserCart(user._id);
  const items = (cart?.items || []).filter(({ product }) => product && product.status === "active");

  if (!items.length) redirect("/products");

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const hasStock = items.every(({ product, quantity }) => Number(product.stock?.quantity || 0) >= quantity);
  const dhakaCharge = Number(process.env.DELIVERY_CHARGE_DHAKA || 70);
  const outsideCharge = Number(process.env.DELIVERY_CHARGE_OUTSIDE_DHAKA || 100);

  return (
    <main className="store-container min-h-screen py-8 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <Link href="/products" className="inline-flex items-center gap-2 text-sm text-neutral-500 transition-colors hover:text-[var(--store-primary)]">
          <ArrowLeft size={16} /> Continue shopping
        </Link>

        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--store-primary)]">Almost there</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl">Checkout</h1>
          <p className="mt-2 text-sm text-neutral-500">Confirm your delivery details and place your order securely.</p>
        </div>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="min-w-0 rounded-lg border border-neutral-200 bg-white p-5 sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-lg bg-[var(--store-primary)]/10 text-[var(--store-primary)]"><Truck size={20} /></span>
              <div>
                <h2 className="font-semibold text-neutral-900">Delivery information</h2>
                <p className="mt-0.5 text-xs text-neutral-500">Where should we deliver your order?</p>
              </div>
            </div>

            {params?.error ? (
              <p role="alert" className="mb-5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{String(params.error)}</p>
            ) : null}

            {!hasStock ? (
              <div role="alert" className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                One or more items no longer have enough stock. Please return to your cart and update the quantities before placing your order.
                <Link href="/products" className="ml-1 font-semibold underline">Continue shopping</Link>
              </div>
            ) : null}

            <form action={placeOrderAction} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2 text-sm font-medium text-neutral-700">
                  Full name
                  <input required name="fullName" maxLength={100} defaultValue={user.name || ""} autoComplete="name" placeholder="Your full name" className="h-12 rounded-lg border border-neutral-300 bg-white px-3 outline-none transition focus:border-[var(--store-primary)] focus:ring-2 focus:ring-[var(--store-primary)]/15" />
                </label>
                <label className="grid gap-2 text-sm font-medium text-neutral-700">
                  Mobile number
                  <input required name="phone" type="tel" maxLength={20} autoComplete="tel" placeholder="01XXXXXXXXX" className="h-12 rounded-lg border border-neutral-300 bg-white px-3 outline-none transition focus:border-[var(--store-primary)] focus:ring-2 focus:ring-[var(--store-primary)]/15" />
                </label>
              </div>

              <label className="grid gap-2 text-sm font-medium text-neutral-700">
                Full delivery address
                <textarea required name="address" rows={3} maxLength={500} autoComplete="street-address" placeholder="House, road, block, landmark…" className="resize-y rounded-lg border border-neutral-300 bg-white px-3 py-3 outline-none transition focus:border-[var(--store-primary)] focus:ring-2 focus:ring-[var(--store-primary)]/15" />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2 text-sm font-medium text-neutral-700">
                  Area / Thana
                  <input required name="area" maxLength={100} autoComplete="address-level3" placeholder="e.g. Mirpur" className="h-12 rounded-lg border border-neutral-300 bg-white px-3 outline-none transition focus:border-[var(--store-primary)] focus:ring-2 focus:ring-[var(--store-primary)]/15" />
                </label>
                <label className="grid gap-2 text-sm font-medium text-neutral-700">
                  City / District
                  <input required name="city" maxLength={100} defaultValue="Dhaka" autoComplete="address-level2" placeholder="e.g. Dhaka" className="h-12 rounded-lg border border-neutral-300 bg-white px-3 outline-none transition focus:border-[var(--store-primary)] focus:ring-2 focus:ring-[var(--store-primary)]/15" />
                </label>
              </div>

              <label className="grid gap-2 text-sm font-medium text-neutral-700">
                Delivery note <span className="font-normal text-neutral-400">(optional)</span>
                <textarea name="note" rows={2} maxLength={500} placeholder="Any directions for the delivery rider?" className="resize-y rounded-lg border border-neutral-300 bg-white px-3 py-3 outline-none transition focus:border-[var(--store-primary)] focus:ring-2 focus:ring-[var(--store-primary)]/15" />
              </label>

              <label className="grid gap-2 text-sm font-medium text-neutral-700">
                Coupon code <span className="font-normal text-neutral-400">(optional)</span>
                <input name="couponCode" maxLength={40} autoComplete="off" placeholder="Enter coupon code" className="h-12 rounded-lg border border-neutral-300 bg-white px-3 uppercase outline-none transition focus:border-[var(--store-primary)] focus:ring-2 focus:ring-[var(--store-primary)]/15" />
              </label>

              <div className="rounded-lg border border-neutral-200 p-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-lg bg-neutral-100 text-neutral-700"><CreditCard size={18} /></span>
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">Payment method</p>
                    <p className="text-xs text-neutral-500">Pay when your order arrives</p>
                  </div>
                </div>
                <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-lg border border-[var(--store-primary)]/30 bg-[var(--store-primary)]/5 p-3 text-sm">
                  <input type="radio" name="paymentMethod" value="cod" defaultChecked className="accent-[var(--store-primary)]" />
                  <span className="font-medium">Cash on Delivery</span>
                  <span className="ml-auto text-xs text-neutral-500">Available</span>
                </label>
                <p className="mt-3 text-xs leading-5 text-neutral-500">Online payment will be added after payment gateway credentials and server-side callback verification are configured.</p>
              </div>

              <button type="submit" disabled={!hasStock} className="flex min-h-12 w-full items-center justify-center rounded-lg bg-[var(--store-primary)] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
                Place order
              </button>
              <p className="text-center text-xs text-neutral-500">Your final delivery charge is confirmed from the delivery city.</p>
            </form>
          </section>

          <aside className="h-fit rounded-lg border border-neutral-200 bg-white p-5 lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold text-neutral-900">Order summary</h2>
            <p className="mt-1 text-xs text-neutral-500">{items.reduce((sum, item) => sum + item.quantity, 0)} items in your cart</p>

            <div className="mt-4 divide-y divide-neutral-100">
              {items.map(({ product, quantity }) => {
                const image = product.images?.find((entry) => entry.isPrimary)?.url || product.images?.[0]?.url;
                return (
                  <div key={product._id.toString()} className="flex gap-3 py-3">
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                      {image ? <Image src={image} alt="" fill sizes="64px" className="object-cover" /> : <ShoppingBagFallback />}
                      <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-neutral-800 text-[10px] font-semibold text-white">{quantity}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-medium text-neutral-800">{product.name}</p>
                      <p className="mt-1 text-xs text-neutral-500">{money(product.price)} each</p>
                    </div>
                    <strong className="shrink-0 text-sm">{money(product.price * quantity)}</strong>
                  </div>
                );
              })}
            </div>

            <div className="mt-2 space-y-3 border-t border-neutral-200 pt-4 text-sm">
              <div className="flex justify-between gap-3"><span className="text-neutral-500">Subtotal</span><span className="font-medium">{money(subtotal)}</span></div>
              <div className="flex justify-between gap-3"><span className="text-neutral-500">Delivery</span><span className="text-right text-xs text-neutral-600">{money(dhakaCharge)} Dhaka · {money(outsideCharge)} outside</span></div>
              <div className="flex justify-between gap-3 border-t border-neutral-200 pt-3 text-base font-semibold"><span>Estimated total (Dhaka)</span><span>{money(subtotal + dhakaCharge)}</span></div>
            </div>

            <div className="mt-5 flex items-start gap-2 rounded-lg bg-neutral-50 p-3 text-xs leading-5 text-neutral-600">
              <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[var(--store-primary)]" />
              Product prices and stock are checked again securely when you place the order.
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function ShoppingBagFallback() {
  return <div className="grid size-full place-items-center text-xs text-neutral-400">HC</div>;
}
