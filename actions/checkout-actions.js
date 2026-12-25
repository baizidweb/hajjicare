"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { createCheckoutOrder } from "@/services/order/operations";

export async function placeOrderAction(_previousState, formData) {
  try {
    const parseJson = (name) => {
      try {
        return JSON.parse(String(formData.get(name) || "null"));
      } catch {
        throw new Error(
          "Checkout information is invalid. Refresh the page and try again.",
        );
      }
    };

    if (String(formData.get("paymentMethod") || "") !== "cod") {
      throw new Error("Only Cash on Delivery is currently available.");
    }

    const user = await getCurrentUser();
    const result = await createCheckoutOrder({
      customerId: user?._id || null,
      cartItems: parseJson("cartItems"),
      shippingAddress: parseJson("shippingAddress"),
      billingAddress: parseJson("billingAddress"),
      notes: formData.get("notes"),
      checkoutToken: formData.get("checkoutToken"),
    });

    revalidatePath("/account");
    revalidatePath("/account/orders");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/inventory");
    revalidatePath("/admin");
    revalidatePath("/shop");
    revalidatePath("/", "layout");
    return {
      success: true,
      message: "Your order has been placed successfully.",
      orderNumber: result.orderNumber,
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Unable to place your order. Please try again.",
      orderNumber: "",
    };
  }
}
