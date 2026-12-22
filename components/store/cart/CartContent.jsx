"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/store/cart/CartProvider";

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(value || 0);
}

export default function CartContent() {
  const { items, subtotal, updateQuantity, removeItem } = useCart();

  if (!items.length) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center rounded-md border border-dashed border-store-border bg-white px-5 py-12 text-center">
        <ShoppingBag size={30} className="text-store-muted" />
        <h2 className="mt-3 text-base font-semibold text-store-foreground">Your cart is empty</h2>
        <p className="mt-1 text-xs text-store-muted">Explore the shop and add products to your cart.</p>
        <Link href="/shop" className="mt-5 inline-flex h-10 items-center rounded-md bg-store-primary px-4 text-xs font-semibold text-white hover:bg-brand-deep-green">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="overflow-hidden rounded-md border border-store-border bg-white">
        {items.map((item) => (
          <article key={item.productId} className="flex gap-3 border-b border-store-border-muted p-4 last:border-b-0 sm:gap-5">
            <div className="relative size-20 shrink-0 overflow-hidden rounded-md bg-store-surface-muted sm:size-24">
              {item.image ? <Image src={item.image} alt={item.name} fill unoptimized sizes="96px" className="object-cover" /> : null}
            </div>
            <div className="min-w-0 flex-1">
              <Link href={"/product/" + item.slug} className="line-clamp-2 text-sm font-semibold text-store-foreground hover:text-store-primary">{item.name}</Link>
              <p className="mt-1 text-sm font-bold text-store-primary">{formatPrice(item.price)}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex h-8 items-center rounded-md border border-store-border">
                  <button type="button" aria-label="Decrease quantity" onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="inline-flex size-8 items-center justify-center text-store-muted hover:text-store-primary"><Minus size={13} /></button>
                  <span className="w-7 text-center text-xs font-semibold tabular-nums">{item.quantity}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="inline-flex size-8 items-center justify-center text-store-muted hover:text-store-primary"><Plus size={13} /></button>
                </div>
                <button type="button" onClick={() => removeItem(item.productId)} className="inline-flex items-center gap-1.5 text-xs font-medium text-store-muted hover:text-red-600"><Trash2 size={13} /> Remove</button>
              </div>
            </div>
            <p className="hidden shrink-0 text-sm font-semibold tabular-nums text-store-foreground sm:block">{formatPrice(item.price * item.quantity)}</p>
          </article>
        ))}
      </section>
      <aside className="h-fit rounded-md border border-store-border bg-white p-5">
        <h2 className="text-base font-semibold text-store-foreground">Order summary</h2>
        <div className="mt-4 flex items-center justify-between border-b border-store-border-muted pb-4 text-sm"><span className="text-store-muted">Subtotal</span><span className="font-semibold tabular-nums text-store-foreground">{formatPrice(subtotal)}</span></div>
        <p className="mt-3 text-[11px] leading-5 text-store-muted">Shipping and any applicable charges are calculated at checkout.</p>
        <button type="button" disabled className="mt-5 h-10 w-full cursor-not-allowed rounded-md bg-store-primary px-4 text-xs font-semibold text-white opacity-60" title="Checkout is not available yet">Proceed to checkout</button>
        <Link href="/shop" className="mt-3 flex h-9 items-center justify-center text-xs font-semibold text-store-primary hover:underline">Continue shopping</Link>
      </aside>
    </div>
  );
}
