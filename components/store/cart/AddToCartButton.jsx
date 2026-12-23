"use client";

import { useState } from "react";
import { ShoppingCart, Check } from "lucide-react";
import { useCart } from "@/components/store/cart/CartProvider";

export default function AddToCartButton({ product, view = "grid" }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const outOfStock = Number.isFinite(Number(product.stock)) && Number(product.stock) <= 0;

  function handleAdd() {
    if (outOfStock) return;
    addItem({
      productId: String(product._id),
      name: product.name,
      slug: product.slug,
      price: Number(product.price),
      image: product.images?.[0]?.url || "",
      stock: Number.isFinite(Number(product.stock)) ? Number(product.stock) : 99,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  }

  return (
    <button type="button" onClick={handleAdd} disabled={outOfStock} className={"mt-3 inline-flex h-9 items-center justify-center gap-2 rounded-md border px-3 text-xs font-semibold transition-colors " + (view === "list" ? "w-fit" : "w-full") + (outOfStock ? " cursor-not-allowed border-store-border bg-store-surface-muted text-store-muted" : added ? " border-store-primary bg-store-primary text-white" : " border-store-primary/25 bg-white text-store-primary hover:bg-store-primary hover:text-white")}>
      {added ? <Check size={14} /> : <ShoppingCart size={14} />}
      {outOfStock ? "Out of stock" : added ? "Added to cart" : "Add to cart"}
    </button>
  );
}
