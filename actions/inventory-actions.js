"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { adjustProductStock } from "@/services/order/order-service";

export async function adjustInventoryAction(_previousState, formData) {
  try {
    const admin = await requireAdmin();
    await adjustProductStock(
      String(formData.get("productId") || ""),
      formData.get("quantityDelta"),
      formData.get("note"),
      admin._id,
    );
    revalidatePath("/admin/inventory");
    revalidatePath("/admin/products");
    revalidatePath("/shop");
    revalidatePath("/", "layout");
    return { success: true, message: "Inventory updated and movement recorded." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to update inventory." };
  }
}
