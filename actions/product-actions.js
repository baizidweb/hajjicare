"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  createProduct,
  deleteProduct,
  setProductStatus,
  updateProduct,
} from "@/services/catalog/product-admin-service";

function readProductForm(formData) {
  return {
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    sku: formData.get("sku"),
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice"),
    stock: formData.get("stock"),
    category: formData.get("category"),
    brand: formData.get("brand"),
    images: String(formData.get("images") || "")
      .split(/\r?\n/)
      .map((url) => url.trim())
      .filter(Boolean),
    status: formData.get("status"),
    isFeatured: formData.get("isFeatured") === "true",
  };
}

function refreshProductViews() {
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  revalidatePath("/shop");
  revalidatePath("/", "layout");
}

export async function saveProductAction(_previousState, formData) {
  try {
    await requireAdmin();
    const productId = String(formData.get("productId") || "");
    const input = readProductForm(formData);

    if (productId) await updateProduct(productId, input);
    else await createProduct(input);

    refreshProductViews();
    return { success: true, message: productId ? "Product updated successfully." : "Product created successfully." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to save this product." };
  }
}

export async function deleteProductAction(_previousState, formData) {
  try {
    await requireAdmin();
    await deleteProduct(String(formData.get("productId") || ""));
    refreshProductViews();
    return { success: true, message: "Product deleted successfully." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to delete this product." };
  }
}

export async function setProductStatusAction(_previousState, formData) {
  try {
    await requireAdmin();
    const productId = String(formData.get("productId") || "");
    const status = String(formData.get("status") || "");
    await setProductStatus(productId, status);
    refreshProductViews();
    return { success: true, message: "Product status updated successfully." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to update product status." };
  }
}
