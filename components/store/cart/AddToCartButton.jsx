"use client";

import { Minus, Plus, ShoppingCart } from "lucide-react";
import { useCart } from "@/components/store/cart/CartProvider";

export default function AddToCartButton({ product, view = "grid" }) {
  const { items, addItem, updateQuantity, removeItem } = useCart();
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

  if (outOfStock) {
    return (
      <button
        type="button"
        disabled
        className={`mt-3 inline-flex h-9 cursor-not-allowed items-center justify-center gap-2 rounded-md border border-store-border bg-store-surface-muted px-3 text-xs font-semibold text-store-muted ${isList ? "w-fit" : "w-full"}`}
      >
        Out of stock
      </button>
    );
  }

  if (quantity > 0) {
    return (
      <div
        className={`mt-3 inline-flex h-9 items-center justify-between rounded-md border border-store-primary/30 bg-store-primary/5 text-store-primary ${isList ? "w-32" : "w-full"}`}
        aria-label={`Quantity in cart: ${quantity}`}
      >
        <button
          type="button"
          onClick={handleDecrease}
          aria-label={quantity === 1 ? "Remove from cart" : "Decrease quantity"}
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-l-md transition-colors hover:bg-store-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-store-primary"
        >
          <Minus size={14} />
        </button>
        <span className="min-w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
          {quantity}
        </span>
        <button
          type="button"
          onClick={handleIncrease}
          disabled={quantity >= maxStock}
          aria-label="Increase quantity"
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-r-md transition-colors hover:bg-store-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-store-primary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={14} />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      className={`mt-3 inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-store-primary/25 bg-white px-3 text-xs font-semibold text-store-primary transition-colors hover:bg-store-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary/30 focus-visible:ring-offset-1 ${isList ? "w-fit" : "w-full"}`}
    >
      <ShoppingCart size={14} />
      Add to cart
    </button>
  );
}
