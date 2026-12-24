"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { cancelOrder, setOrderStatus } from "@/services/order/order-service";

export async function cancelOrderAction(_previousState, formData) {
  try {
    const admin = await requireAdmin();
    await cancelOrder(String(formData.get("orderId") || ""), admin._id);
    revalidatePath("/admin/orders");
    revalidatePath("/admin/inventory");
    revalidatePath("/admin");
    revalidatePath("/shop");
    revalidatePath("/", "layout");
    return { success: true };
  } catch (error) {
    return { success: false, message: error.message || "Unable to cancel this order." };
  }
}

export async function setOrderStatusAction(_previousState, formData) {
  try {
    const admin = await requireAdmin();
    await setOrderStatus(
      String(formData.get("orderId") || ""),
      String(formData.get("status") || ""),
      admin._id,
    );
    revalidatePath("/admin/orders");
    revalidatePath("/admin/inventory");
    revalidatePath("/admin/products");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    return { success: false, message: error.message || "Unable to update this order." };
  }
}
