"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  createCategory,
  moveCategoryToTrash,
  permanentlyDeleteCategory,
  restoreCategory,
  setCategoryStatus,
  updateCategory,
} from "@/services/category/management";

function readCategoryForm(formData) {
  return {
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    image: formData.get("image"),
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
    parent: formData.get("parent"),
    sortOrder: formData.get("sortOrder"),
  };
}

function refreshCategoryViews() {
  revalidatePath("/admin/categories");
  revalidatePath("/admin");
  revalidatePath("/", "layout");
}

export async function saveCategoryAction(_previousState, formData) {
  try {
    const admin = await requireAdmin();
    const categoryId = String(formData.get("categoryId") || "");
    const input = readCategoryForm(formData);
    if (categoryId) await updateCategory(categoryId, input, admin._id);
    else await createCategory(input, admin._id);
    refreshCategoryViews();
    return { success: true, message: categoryId ? "Category updated successfully." : "Category created successfully." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to save this category." };
  }
}

export async function deleteCategoryAction(_previousState, formData) {
  try {
    const admin = await requireAdmin();
    await moveCategoryToTrash(String(formData.get("categoryId") || ""), admin._id);
    refreshCategoryViews();
    return { success: true, message: "Category moved to trash." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to move this category to trash." };
  }
}

export async function restoreCategoryAction(_previousState, formData) {
  try {
    const admin = await requireAdmin();
    await restoreCategory(String(formData.get("categoryId") || ""), admin._id);
    refreshCategoryViews();
    return { success: true, message: "Category restored successfully." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to restore this category." };
  }
}

export async function permanentlyDeleteCategoryAction(_previousState, formData) {
  try {
    await requireAdmin();
    await permanentlyDeleteCategory(String(formData.get("categoryId") || ""));
    refreshCategoryViews();
    return { success: true, message: "Category permanently deleted." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to permanently delete this category." };
  }
}

export async function toggleCategoryStatusAction(_previousState, formData) {
  try {
    const admin = await requireAdmin();
    const categoryId = String(formData.get("categoryId") || "");
    const isActive = formData.get("isActive") === "true";
    await setCategoryStatus(categoryId, isActive, admin._id);
    refreshCategoryViews();
    return { success: true, message: isActive ? "Category is now active." : "Category has been deactivated." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to update category status." };
  }
}
