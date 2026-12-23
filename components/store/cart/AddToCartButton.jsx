"use client";

import { Minus, Plus, ShoppingCart } from "lucide-react";
import { useCart } from "@/components/store/cart/CartProvider";

export default function AddToCartButton({ product, view = "grid" }) {
  const { items, addItem, updateQuantity, removeItem, openCart } = useCart();
  const productId = String(product._id);
  const cartItem = items.find((item) => item.productId === productId);
  const quantity = cartItem?.quantity || 0;
  const stock = Number(product.stock);
  const outOfStock = Number.isFinite(stock) && stock <= 0;
  const maxStock = Number.isFinite(stock) ? stock : 99;
  const isList = view === "list";

  function handleAdd() {
    if (outOfStock || quantity >= maxStock) return;

    addItem({
      productId,
      name: product.name,
      slug: product.slug,
      price: Number(product.price),
      image: product.images?.[0]?.url || "",
      stock: maxStock,
    });
    openCart();
  }

  function handleDecrease() {
    if (quantity <= 1) {
      removeItem(productId);
      return;
    }

    updateQuantity(productId, quantity - 1);
  }

  function handleIncrease() {
    if (quantity < maxStock) updateQuantity(productId, quantity + 1);
  }

  const controlWidth = isList ? "w-32" : "w-full";

  if (outOfStock) {
    return (
      <div className={`mt-3 inline-flex h-10 ${controlWidth}`}>
        <button
          type="button"
          disabled
          className="inline-flex h-full w-full cursor-not-allowed items-center justify-center rounded-md border border-store-border bg-store-surface-muted px-3 text-xs font-semibold text-store-muted"
        >
          Out of stock
        </button>
      </div>
    );
  }

  return (
    <div
      className={`relative isolate mt-3 h-10 ${controlWidth}`}
      aria-label={quantity > 0 ? `Quantity in cart: ${quantity}` : undefined}
    >
      <button
        type="button"
        onClick={handleAdd}
        aria-hidden={quantity > 0}
        tabIndex={quantity > 0 ? -1 : 0}
        className={`group absolute inset-0 inline-flex h-full w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-md border border-store-primary/25 bg-white px-3 text-xs font-semibold text-store-primary transition-[opacity,transform,background-color,border-color,color] duration-500 ease-out hover:border-store-primary hover:bg-store-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary/30 focus-visible:ring-offset-2 motion-reduce:transition-none ${
          quantity > 0
            ? "pointer-events-none scale-95 opacity-0"
            : "scale-100 opacity-100"
        }`}
      >
        <ShoppingCart
          size={15}
          className="transition-transform duration-500 group-hover:-translate-y-0.5 motion-reduce:transition-none"
        />
        <span>Add to cart</span>
      </button>

      <div
        aria-hidden={quantity === 0}
        className={`absolute inset-0 inline-flex h-full items-center justify-between overflow-hidden rounded-md border border-store-primary/30 bg-store-primary/[0.06] text-store-primary transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
          quantity > 0
            ? "scale-100 opacity-100"
            : "pointer-events-none scale-95 opacity-0"
        }`}
      >
        <button
          type="button"
          onClick={handleDecrease}
          tabIndex={quantity > 0 ? 0 : -1}
          aria-label={quantity === 1 ? "Remove from cart" : "Decrease quantity"}
          className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-l-md bg-store-primary text-white transition-colors duration-300 hover:bg-store-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-store-primary"
        >
          <Minus size={14} strokeWidth={2} />
        </button>

        <span
          key={quantity}
          aria-live="polite"
          className="inline-flex h-full min-w-8 flex-1 items-center justify-center border-x border-store-border bg-white text-sm font-bold tabular-nums text-store-foreground"
        >
          {quantity}
        </span>

        <button
          type="button"
          onClick={handleIncrease}
          disabled={quantity >= maxStock}
          tabIndex={quantity > 0 ? 0 : -1}
          aria-label="Increase quantity"
          className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-r-md bg-store-primary text-white transition-colors duration-300 hover:bg-store-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-store-primary disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Plus size={14} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
