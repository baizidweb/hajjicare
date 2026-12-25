"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { cookies } from "next/headers";
import User from "@/models/User";
import { findUserByEmail, hashPassword, verifyPassword } from "@/services/auth/authentication";
import { createSessionToken, SESSION_COOKIE_NAME, sessionCookieOptions } from "@/lib/auth/session-token";
import {
  cancelCustomerOrder,
  deleteCustomerAddress,
  saveCustomerAddress,
  setCustomerWishlist,
  setDefaultCustomerAddress,
  updateCustomerProfile,
  trackOrderByPhone,
} from "@/services/customer/account";

async function getCustomer() {
  const user = await getCurrentUser();
  if (!user || user.role !== "user") throw new Error("Please sign in to continue.");
  return user;
}

export async function updateCustomerProfileAction(_previousState, formData) {
  try {
    const user = await getCustomer();
    const profile = await updateCustomerProfile(user._id, {
      name: formData.get("name"),
      phone: formData.get("phone"),
    });
    revalidatePath("/account");
    revalidatePath("/account/profile");
    revalidatePath("/", "layout");
    return { success: true, message: "Your profile has been updated.", profile };
  } catch (error) {
    return { success: false, message: error.message || "Unable to update your profile." };
  }
}

export async function saveCustomerAddressAction(_previousState, formData) {
  try {
    const user = await getCustomer();
    await saveCustomerAddress(user._id, {
      addressId: formData.get("addressId"),
      label: formData.get("label"),
      name: formData.get("name"),
      phone: formData.get("phone"),
      email: formData.get("email"),
      division: formData.get("division"),
      district: formData.get("district"),
      area: formData.get("area"),
      address: formData.get("address"),
      isDefault: formData.get("isDefault"),
    });
    revalidatePath("/account");
    revalidatePath("/account/addresses");
    return { success: true, message: "Delivery address saved." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to save this address." };
  }
}

export async function deleteCustomerAddressAction(formData) {
  const user = await getCustomer();
  await deleteCustomerAddress(user._id, String(formData.get("addressId") || ""));
  revalidatePath("/account");
  revalidatePath("/account/addresses");
}

export async function setDefaultCustomerAddressAction(formData) {
  const user = await getCustomer();
  await setDefaultCustomerAddress(user._id, String(formData.get("addressId") || ""));
  revalidatePath("/account/addresses");
}

export async function cancelCustomerOrderAction(_previousState, formData) {
  try {
    const user = await getCustomer();
    await cancelCustomerOrder(user._id, String(formData.get("orderId") || ""));
    revalidatePath("/account");
    revalidatePath("/account/orders");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/inventory");
    return { success: true, message: "Your order has been cancelled." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to cancel this order." };
  }
}

export async function updateWishlistAction(_previousState, formData) {
  try {
    const user = await getCustomer();
    const productId = String(formData.get("productId") || "");
    const shouldSave = String(formData.get("intent") || "") === "save";
    const saved = await setCustomerWishlist(user._id, productId, shouldSave);
    revalidatePath("/wishlist");
    revalidatePath("/account/wishlist");
    return { success: true, saved, message: saved ? "Added to your wishlist." : "Removed from your wishlist." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to update your wishlist." };
  }
}

export async function trackOrderAction(_previousState, formData) {
  try {
    const order = await trackOrderByPhone(
      formData.get("orderNumber"),
      formData.get("phone"),
    );
    return { success: true, order };
  } catch (error) {
    return { success: false, message: error.message || "Unable to find this order." };
  }
}

export async function changeCustomerPasswordAction(_previousState, formData) {
  try {
    const user = await getCustomer();
    const currentPassword = String(formData.get("currentPassword") || "");
    const newPassword = String(formData.get("newPassword") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");

    if (!currentPassword || currentPassword.length > 128) {
      throw new Error("Enter your current password.");
    }
    if (newPassword.length < 10 || newPassword.length > 128) {
      throw new Error("New password must be 10–128 characters.");
    }
    if (newPassword !== confirmPassword) {
      throw new Error("New passwords do not match.");
    }
    if (currentPassword === newPassword) {
      throw new Error("Choose a password different from your current one.");
    }

    const account = await findUserByEmail(user.email, { includePassword: true });
    if (!account?.password || !(await verifyPassword(currentPassword, account.password))) {
      throw new Error("Your current password is incorrect.");
    }

    const passwordHash = await hashPassword(newPassword);
    const versionFilter = account.sessionVersion > 0
      ? { sessionVersion: account.sessionVersion }
      : { $or: [{ sessionVersion: 0 }, { sessionVersion: { $exists: false } }] };

    const updatedUser = await User.findOneAndUpdate(
      { _id: account._id, role: "user", status: "active", ...versionFilter },
      { $set: { password: passwordHash }, $inc: { sessionVersion: 1 } },
      { new: true },
    ).select("+sessionVersion");

    if (!updatedUser) throw new Error("Your session changed. Sign in again and retry.");

    const cookieStore = await cookies();
    cookieStore.set(
      SESSION_COOKIE_NAME,
      createSessionToken(updatedUser),
      sessionCookieOptions(),
    );

    return { success: true, message: "Your password has been changed." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to change your password." };
  }
}
