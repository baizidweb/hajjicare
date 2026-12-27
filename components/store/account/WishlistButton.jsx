"use client";

import { useActionState } from "react";
import { Heart, Trash2 } from "lucide-react";
import { updateWishlistAction } from "@/actions/customer-actions";

export default function WishlistButton({ productId, isWishlisted = false }) {
  const [state, formAction, pending] = useActionState(updateWishlistAction, {
    success: false,
    saved: isWishlisted,
    message: "",
  });
  const saved = state.success ? state.saved : isWishlisted;

  return (
    <form action={formAction}>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="intent" value={saved ? "remove" : "save"} />
      <button
        type="submit"
        disabled={pending}
        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        title={saved ? "Remove from wishlist" : "Add to wishlist"}
        className={[
          "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md border bg-surface transition-colors disabled:cursor-not-allowed disabled:opacity-50",
          saved
            ? "border-primary bg-primary-subtle text-primary"
            : "border-border text-muted hover:border-primary hover:text-primary",
        ].join(" ")}
      >
        <Heart size={19} fill={saved ? "currentColor" : "none"} />
      </button>
      {state.message ? <span role="status" className="sr-only">{state.message}</span> : null}
    </form>
  );
}

export function WishlistRemoveButton({ productId }) {
  const [state, formAction, pending] = useActionState(updateWishlistAction, {
    success: false,
    message: "",
  });

  return (
    <form action={formAction}>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="intent" value="remove" />
      <button
        type="submit"
        disabled={pending}
        aria-label="Remove from wishlist"
        className="inline-flex size-11 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-danger/5 hover:text-danger disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Trash2 size={19} />
      </button>
      {state.message ? <span role="status" className="sr-only">{state.message}</span> : null}
    </form>
  );
}
