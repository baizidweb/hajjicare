"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { updateCartItemAction } from "@/app/actions/storeActions";

export default function CartDrawer({ open, onClose }) {
  const router = useRouter();
  const [cart, setCart] = useState({ items: [], itemCount: 0, subtotal: 0 });
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");

  const loadCart = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/cart", { cache: "no-store" });
      if (response.status === 401) {
        setCart({ items: [], itemCount: 0, subtotal: 0 });
        setError("Sign in to view your saved cart.");
        return;
      }
      if (!response.ok) throw new Error("Unable to load your cart.");
      setCart(await response.json());
    } catch (loadError) {
      setError(loadError.message || "Unable to load your cart.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const loadTimer = window.setTimeout(() => loadCart(), 0);
    function closeOnEscape(event) {
      if (event.key === "Escape") onClose();
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      window.clearTimeout(loadTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open, loadCart, onClose]);

  async function changeQuantity(item, quantity) {
    setUpdatingId(item.productId);
    setError("");
    try {
      const formData = new FormData();
      formData.set("productId", item.productId);
      formData.set("quantity", String(quantity));
      await updateCartItemAction(formData);
      await loadCart();
      router.refresh();
    } catch (updateError) {
      setError(updateError.message || "Unable to update this item.");
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <>
      {true && (
        <div className={`fixed inset-0 z-[100] transition-opacity duration-200 ease-out motion-reduce:transition-none ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} aria-hidden={!open}>
          <button type="button" aria-label="Close cart" onClick={onClose} className="absolute inset-0 cursor-pointer bg-black/45 transition-opacity duration-200 ease-out" disabled={!open} tabIndex={open ? 0 : -1} />
          <aside role="dialog" aria-modal="true" aria-hidden={!open} inert={!open} aria-labelledby="cart-drawer-title" className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white transition-transform duration-200 ease-out motion-reduce:transition-none ${open ? "translate-x-0" : "translate-x-full"}`}>
            <div className="flex items-center justify-between border-b px-5 py-4">
              <div>
                <h2 id="cart-drawer-title" className="text-lg font-semibold">Your cart</h2>
                <p className="mt-0.5 text-xs text-neutral-500">{cart.itemCount} {cart.itemCount === 1 ? "item" : "items"}</p>
              </div>
              <button type="button" aria-label="Close cart" onClick={onClose} className="grid size-9 place-items-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100"><X size={20} /></button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              {loading && !cart.items.length ? <p className="py-12 text-center text-sm text-neutral-500">Loading cart…</p> : null}
              {error ? <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : null}
              {!loading && !cart.items.length && !error ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <ShoppingBag size={36} className="text-neutral-300" />
                  <p className="mt-4 font-medium">Your cart is empty</p>
                  <p className="mt-1 text-sm text-neutral-500">Add products to get started.</p>
                  <Link href="/products" onClick={onClose} className="mt-5 rounded-lg bg-[var(--store-primary)] px-5 py-3 text-sm font-semibold text-white">Continue shopping</Link>
                </div>
              ) : (
                <div className="divide-y divide-neutral-100">
                  {cart.items.map((item) => (
                    <div key={item.productId} className="flex gap-3 py-4">
                      <div className="size-20 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                        {item.image ? <Image src={item.image} alt="" width={80} height={80} className="size-full object-cover" /> : <div className="grid size-full place-items-center text-neutral-300"><ShoppingBag size={24} /></div>}
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link href={`/products/${item.slug}`} onClick={onClose} className="line-clamp-2 text-sm font-medium hover:text-[var(--store-primary)]">{item.name}</Link>
                        <p className="mt-1 text-sm font-semibold">৳{item.price.toLocaleString("en-BD")}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <button type="button" disabled={updatingId === item.productId} onClick={() => changeQuantity(item, item.quantity - 1)} aria-label={item.quantity === 1 ? "Remove item" : "Decrease quantity"} className="grid size-7 place-items-center rounded border text-neutral-600 disabled:opacity-50">{item.quantity === 1 ? <Trash2 size={13} /> : <Minus size={13} />}</button>
                          <span className="min-w-5 text-center text-xs tabular-nums">{item.quantity}</span>
                          <button type="button" disabled={updatingId === item.productId || item.quantity >= item.stockQuantity || item.quantity >= 99} onClick={() => changeQuantity(item, item.quantity + 1)} aria-label="Increase quantity" className="grid size-7 place-items-center rounded border text-neutral-600 disabled:opacity-50"><Plus size={13} /></button>
                        </div>
                      </div>
                      <p className="shrink-0 text-sm font-semibold">৳{(item.price * item.quantity).toLocaleString("en-BD")}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.items.length > 0 && (
              <div className="border-t px-5 py-5">
                <div className="flex justify-between text-sm"><span className="text-neutral-600">Subtotal</span><strong>৳{cart.subtotal.toLocaleString("en-BD")}</strong></div>
                <p className="mt-1 text-xs text-neutral-500">Delivery is calculated at checkout.</p>
                <Link href="/checkout" onClick={onClose} className="mt-5 block rounded-lg bg-[var(--store-primary)] px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:opacity-90">Proceed to checkout</Link>
                <button type="button" onClick={onClose} className="mt-3 w-full py-2 text-sm font-medium text-neutral-600 hover:text-neutral-900">Continue shopping</button>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
