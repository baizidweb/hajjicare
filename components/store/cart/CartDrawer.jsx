"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/components/store/cart/CartProvider";

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export default function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isCartOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") closeCart();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCartOpen, closeCart]);

  return (
    <div
      className={`fixed inset-0 z-[100] ${isCartOpen ? "visible" : "invisible pointer-events-none"}`}
      aria-hidden={!isCartOpen}
    >
      <button
        type="button"
        aria-label="Close cart"
        tabIndex={isCartOpen ? 0 : -1}
        onClick={closeCart}
        className={`absolute inset-0 size-full cursor-pointer bg-black/40 transition-opacity duration-300 motion-reduce:transition-none ${isCartOpen ? "opacity-100" : "opacity-0"}`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col border-l border-border bg-white transition-transform duration-300 ease-out motion-reduce:transition-none ${isCartOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex min-h-[68px] items-center justify-between border-b border-border px-5">
          <div>
            <h2 className="text-base font-semibold text-store-foreground">Your cart</h2>
            <p className="mt-0.5 text-[11px] text-store-muted">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </p>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart drawer"
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-store-muted transition-colors hover:bg-store-background hover:text-store-primary"
          >
            <X size={20} />
          </button>
        </div>

        {!items.length ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <span className="inline-flex size-16 items-center justify-center rounded-full bg-store-background text-store-primary">
              <ShoppingBag size={27} strokeWidth={1.6} />
            </span>
            <h3 className="mt-4 text-base font-semibold text-store-foreground">Your cart is empty</h3>
            <p className="mt-1.5 max-w-[260px] text-xs leading-5 text-store-muted">
              Explore our collection and add your favourite products.
            </p>
            <Link
              href="/shop"
              onClick={closeCart}
              className="mt-5 inline-flex h-10 items-center justify-center rounded-md bg-store-primary px-5 text-xs font-semibold text-white transition-colors hover:bg-brand-deep-green"
            >
              Explore products
            </Link>
          </div>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <div className="divide-y divide-border-muted px-5">
                {items.map((item) => (
                  <article key={item.productId} className="flex gap-3 py-4">
                    <Link
                      href={"/product/" + item.slug}
                      onClick={closeCart}
                      className="relative size-[76px] shrink-0 overflow-hidden rounded-md bg-store-background"
                    >
                      {typeof item.image === "string" && item.image.trim() ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          unoptimized
                          sizes="76px"
                          className="object-cover"
                        />
                      ) : null}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={"/product/" + item.slug}
                        onClick={closeCart}
                        className="line-clamp-2 text-[13px] font-semibold leading-5 text-store-foreground transition-colors hover:text-store-primary"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-sm font-bold text-store-primary">
                        {formatPrice(item.price)}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between gap-3">
                        <div className="inline-flex h-8 items-center rounded-md border border-border">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            className="inline-flex size-8 cursor-pointer items-center justify-center text-store-muted transition-colors hover:text-store-primary"
                          >
                            <Minus size={13} />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums text-store-foreground">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            disabled={item.quantity >= (Number(item.stock) || 99)}
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            className="inline-flex size-8 cursor-pointer items-center justify-center text-store-muted transition-colors hover:text-store-primary disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-store-muted transition-colors hover:text-store-danger"
                        >
                          <Trash2 size={13} />
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="border-t border-border bg-white px-5 pb-5 pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-store-muted">Subtotal</span>
                <span className="text-base font-bold tabular-nums text-store-foreground">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-5 text-store-muted">
                Shipping and applicable charges are calculated at checkout.
              </p>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-store-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-deep-green"
              >
                Proceed to checkout
              </Link>
              <button
                type="button"
                onClick={closeCart}
                className="mt-2 inline-flex h-9 w-full cursor-pointer items-center justify-center text-xs font-semibold text-store-primary transition-colors hover:underline"
              >
                Continue shopping
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
