"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, ShoppingCart, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { useCart } from "@/components/store/cart/CartProvider";

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export default function ProductPurchaseActions({ product, outOfStock }) {
  const router = useRouter();
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const stock = Number(product.stock) || 0;
  const whatsappText = encodeURIComponent(
    "Assalamu Alaikum, I am interested in " + product.name +
    " ( " + formatPrice(product.price) + " ). Product: " +
    (typeof window === "undefined" ? "" : window.location.origin + "/product/" + product.slug)
  );
  const whatsappUrl = "https://wa.me/?text=" + whatsappText;

  function addSelectedQuantity() {
    if (outOfStock || stock < 1) return;

    for (let index = 0; index < quantity; index += 1) {
      addItem({
        productId: String(product._id),
        name: product.name,
        slug: product.slug,
        price: Number(product.price),
        image: product.images?.[0]?.url || "",
        stock,
      });
    }
    setAdded(true);
  }

  function handleBuyNow() {
    addSelectedQuantity();
    router.push("/checkout");
  }

  return (
    <div className="mt-5 rounded-md border border-store-border bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium text-store-muted">Quantity</p>
          <div className="mt-1.5 inline-flex h-10 items-center rounded-md border border-store-border">
            <button
              type="button"
              onClick={() => setQuantity((current) => Math.max(1, current - 1))}
              disabled={quantity <= 1 || outOfStock}
              aria-label="Decrease quantity"
              className="inline-flex size-10 items-center justify-center text-store-text-secondary transition-colors hover:text-store-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus size={14} />
            </button>
            <span className="min-w-9 text-center text-sm font-semibold tabular-nums text-store-foreground">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((current) => Math.min(stock, current + 1))}
              disabled={outOfStock || quantity >= stock}
              aria-label="Increase quantity"
              className="inline-flex size-10 items-center justify-center text-store-text-secondary transition-colors hover:text-store-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-store-muted">Total</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-store-primary">
            {formatPrice(Number(product.price) * quantity)}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={addSelectedQuantity}
          disabled={outOfStock}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-store-primary bg-white px-4 text-sm font-semibold text-store-primary transition-colors hover:bg-store-primary/[0.06] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingCart size={16} />
          {added ? "Add more to cart" : "Add to cart"}
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={outOfStock}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-deep-green disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingBag size={16} />
          Buy now
        </button>
      </div>

      {added ? (
        <p role="status" className="mt-2 text-xs font-medium text-store-success">
          Added to your cart.
        </p>
      ) : null}

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#25D366]/40 bg-[#25D366]/[0.07] px-4 text-xs font-semibold text-[#168B45] transition-colors hover:bg-[#25D366]/[0.13]"
      >
        <MessageCircle size={16} />
        Ask about this product on WhatsApp
      </a>

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-store-border pt-4">
        <div className="flex items-center gap-2 text-[11px] leading-4 text-store-text-secondary">
          <ShieldCheck size={16} className="shrink-0 text-store-primary" />
          Secure shopping
        </div>
        <div className="flex items-center gap-2 text-[11px] leading-4 text-store-text-secondary">
          <Truck size={16} className="shrink-0 text-store-primary" />
          Delivery available
        </div>
      </div>
    </div>
  );
}
