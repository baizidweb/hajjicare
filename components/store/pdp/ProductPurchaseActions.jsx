"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  MessageCircle,
  ShieldCheck,
  Truck,
} from "lucide-react";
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
  const { items, addItem, openCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const stock = Number(product.stock) || 0;
  const productId = String(product._id);
  const cartQuantity =
    items.find((item) => item.productId === productId)?.quantity || 0;
  const remainingStock = Math.max(0, stock - cartQuantity);
  const selectedQuantity = Math.min(quantity, remainingStock);
  const whatsappNumber = "8801855466400";

  function addSelectedQuantity(showCart = true) {
    if (outOfStock || selectedQuantity < 1) return;

    for (let index = 0; index < selectedQuantity; index += 1) {
      addItem({
        productId,
        name: product.name,
        slug: product.slug,
        price: Number(product.price),
        image: product.images?.[0]?.url || "",
        stock,
      });
    }

    setAdded(true);
    if (showCart) openCart();
  }

  function handleBuyNow() {
    if (outOfStock) return;

    if (remainingStock > 0) addSelectedQuantity(false);
    router.push("/checkout");
  }

  function handleWhatsAppOrder() {
    if (outOfStock) return;

    const productUrl = window.location.origin + "/product/" + product.slug;
    const message = [
      "Assalamu Alaikum, I want to order this product:",
      "",
      "Product: " + product.name,
      "Price: " + formatPrice(product.price),
      "Quantity: " + quantity,
      product.sku ? "SKU: " + product.sku : "",
      "Product link: " + productUrl,
    ]
      .filter(Boolean)
      .join("\n");

    window.open(
      "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(message),
      "_blank",
      "noopener,noreferrer",
    );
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
              className="inline-flex size-10 cursor-pointer items-center justify-center text-store-text-secondary transition-colors hover:text-store-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus size={14} />
            </button>
            <span className="min-w-9 text-center text-sm font-semibold tabular-nums text-store-foreground">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() =>
                setQuantity((current) => Math.min(remainingStock, current + 1))
              }
              disabled={outOfStock || quantity >= remainingStock}
              aria-label="Increase quantity"
              className="inline-flex size-10 cursor-pointer items-center justify-center text-store-text-secondary transition-colors hover:text-store-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-store-muted">Selected total</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-store-primary">
            {formatPrice(Number(product.price) * quantity)}
          </p>
        </div>
      </div>

      {cartQuantity > 0 ? (
        <p className="mt-2 text-[11px] text-store-muted">
          {cartQuantity} already in your cart
          {remainingStock > 0 ? " · " + remainingStock + " more available" : ""}
        </p>
      ) : null}

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={addSelectedQuantity}
          disabled={outOfStock || remainingStock < 1}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-store-primary bg-white px-4 text-sm font-semibold text-store-primary transition-colors hover:bg-store-primary/[0.06] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingCart size={16} />
          {remainingStock < 1 ? "Maximum in cart" : added ? "Add more to cart" : "Add to cart"}
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={outOfStock}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-deep-green disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingBag size={16} />
          Buy now
          <ArrowRight size={15} />
        </button>
      </div>

      {added ? (
        <p role="status" className="mt-2 text-xs font-medium text-store-success">
          Added to your cart.
        </p>
      ) : null}

      <button
        type="button"
        onClick={handleWhatsAppOrder}
        disabled={outOfStock}
        className="mt-3 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#25D366]/40 bg-[#25D366]/[0.07] px-4 text-xs font-semibold text-[#168B45] transition-colors hover:bg-[#25D366]/[0.13] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <MessageCircle size={16} />
        Order on WhatsApp
      </button>

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-store-border pt-4">
        <div className="flex items-center gap-2 text-[11px] leading-4 text-store-text-secondary">
          <ShieldCheck size={16} className="shrink-0 text-store-primary" />
          Secure shopping
        </div>
        <div className="flex items-center gap-2 text-[11px] leading-4 text-store-text-secondary">
          <Truck size={16} className="shrink-0 text-store-primary" />
          Delivery support
        </div>
      </div>
    </div>
  );
}
