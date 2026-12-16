"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { addCartItem } from "@/services/cartService";

export async function addProductCardToCartAction(_previousState, formData) {
  const user = await requireUser();

  try {
    await addCartItem({
      userId: user._id,
      productId: String(formData.get("productId") || ""),
      quantity: 1,
    });

    revalidatePath("/cart");
    return { success: true, error: "" };
  } catch (error) {
    const safeErrors = new Set([
      "Invalid cart item.",
      "Product is unavailable or out of stock.",
      "Requested quantity exceeds available stock.",
      "Requested quantity exceeds available stock or cart limit.",
    ]);

    return {
      success: false,
      error: safeErrors.has(error.message)
        ? error.message
        : "Unable to add this product. Please try again.",
    };
  }
}
