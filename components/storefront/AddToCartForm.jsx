"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { ShoppingBag } from "lucide-react";
import { addToCartAction } from "@/actions/storeActions";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--store-primary)] px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <ShoppingBag size={17} />
      {pending ? "Adding…" : "Add to cart"}
    </button>
  );
}

export default function AddToCartForm({ productId, stockQuantity }) {
  const [quantity, setQuantity] = useState(1);

  async function handleAddToCart(formData) {
    await addToCartAction(formData);
    window.dispatchEvent(new Event("hajjicare:cart-open"));
  }

  return (
    <form action={handleAddToCart} className="mt-7 flex flex-wrap items-end gap-3">
      <input type="hidden" name="productId" value={productId} />
      <label className="grid gap-2 text-sm font-medium">
        Quantity
        <input
          type="number"
          name="quantity"
          min="1"
          max={Math.min(99, stockQuantity)}
          value={quantity}
          onChange={(event) => setQuantity(Math.max(1, Math.min(Math.min(99, stockQuantity), Number(event.target.value) || 1)))}
          className="h-12 w-24 rounded-lg border border-neutral-300 bg-white px-3 text-center outline-none transition focus:border-[var(--store-primary)] focus:ring-2 focus:ring-[var(--store-primary)]/15"
        />
      </label>
      <SubmitButton />
    </form>
  );
}
