"use client";

import { useActionState, useEffect } from "react";
import { ShoppingBag } from "lucide-react";
import { addProductCardToCartAction } from "@/actions/cartCardActions";

const initialState = { success: false, error: "" };

export default function ProductCardAddToCart({
  productId,
  productName,
  stockQuantity = 0,
}) {
  const [state, formAction, pending] = useActionState(
    addProductCardToCartAction,
    initialState,
  );

  useEffect(() => {
    if (state.success) {
      window.dispatchEvent(new Event("hajjicare:cart-open"));
    }
  }, [state]);

  const inStock = Number(stockQuantity) > 0;

  return (
    <div className="mt-3">
      <form action={formAction}>
        <input type="hidden" name="productId" value={productId} />
        <button
          type="submit"
          disabled={!inStock || pending}
          aria-label={`Add ${productName} to cart`}
          className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[var(--store-primary)] bg-[var(--store-primary)] px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:border-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-400 disabled:opacity-100"
        >
          <ShoppingBag size={15} aria-hidden="true" />
          {pending ? "Adding…" : inStock ? "Add to cart" : "Out of stock"}
        </button>
      </form>
      {state.error ? (
        <p role="alert" className="mt-2 text-xs leading-5 text-red-600">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}
