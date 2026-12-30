"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";


export default function AddToCartForm({ productId }) {
  const [state, formAction, isPending] = useActionState(addToCartAction, null);

  return (
    <form action={formAction}>
      <input type="hidden" name="productId" value={productId} />
      <Button type="submit" size="lg" variant="primary" isLoading={isPending}>
        Add to Cart
      </Button>
    </form>
  );
}