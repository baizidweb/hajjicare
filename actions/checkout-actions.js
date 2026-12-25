"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { createCheckoutOrder } from "@/services/order/operations";

export async function placeOrderAction(_previousState, formData) {
  let user;
  try {
    user = await getCurrentUser();
  } catch (error) {
    console.error("[checkout] Unable to verify customer session:", error);
    return { success: false, message: "We couldn't verify your account. Please sign in again.", orderNumber: "" };
  }

  // Guests may prepare checkout, but order creation requires a customer session.
  if (!user) redirect("/login?redirect=%2Fcheckout");
  if (user.role !== "user") {
    return { success: false, message: "Please sign in with a customer account to place this order.", orderNumber: "" };
  }

  let result;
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

    result = await createCheckoutOrder({
      customerId: user._id,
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
  } catch (error) {
    console.error("[checkout] Order placement failed:", error);
    return {
      success: false,
      message: error.message || "Unable to place your order. Please try again.",
      orderNumber: "",
    };
  }

  // Return the order number to useActionState so checkout can render its success screen.
  return {
    success: true,
    message: "Your order has been placed successfully.",
    orderNumber: result.orderNumber,
  };
}
