"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  createCategory,
  deleteCategory,
  setCategoryStatus,
  updateCategory,
} from "@/services/category/category-service";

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
    await requireAdmin();

    const categoryId = String(formData.get("categoryId") || "");
    const input = readCategoryForm(formData);

    if (categoryId) {
      await updateCategory(categoryId, input);
    } else {
      await createCategory(input);
    }

    refreshCategoryViews();
    return {
      success: true,
      message: categoryId
        ? "Category updated successfully."
        : "Category created successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Unable to save this category.",
    };
  }
}

export async function deleteCategoryAction(_previousState, formData) {
  try {
    await requireAdmin();
    await deleteCategory(String(formData.get("categoryId") || ""));
    refreshCategoryViews();
    return { success: true, message: "Category deleted successfully." };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Unable to delete this category.",
    };
  }
}

export async function toggleCategoryStatusAction(_previousState, formData) {
  try {
    await requireAdmin();
    const categoryId = String(formData.get("categoryId") || "");
    const isActive = formData.get("isActive") === "true";
    await setCategoryStatus(categoryId, isActive);
    refreshCategoryViews();
    return {
      success: true,
      message: isActive
        ? "Category is now active."
        : "Category has been deactivated.",
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Unable to update category status.",
    };
  }
}
