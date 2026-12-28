"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  createBrand,
  moveBrandToTrash,
  permanentlyDeleteBrand,
  restoreBrand,
  setBrandStatus,
  updateBrand,
} from "@/services/brand/management";

function readBrandForm(formData) {
  return {
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    logo: formData.get("logo"),
    banner: formData.get("banner"),
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
  };
}

function refreshBrandViews() {
  revalidatePath("/admin/brands");
  revalidatePath("/admin");
  revalidatePath("/", "layout");
}

export async function saveBrandAction(_previousState, formData) {
  try {
    const admin = await requireAdmin();
    const brandId = String(formData.get("brandId") || "");
    const input = readBrandForm(formData);
    if (brandId) await updateBrand(brandId, input, admin._id);
    else await createBrand(input, admin._id);
    refreshBrandViews();
    return { success: true, message: brandId ? "Brand updated successfully." : "Brand created successfully." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to save this brand." };
  }
}

export async function deleteBrandAction(_previousState, formData) {
  try {
    const admin = await requireAdmin();
    await moveBrandToTrash(String(formData.get("brandId") || ""), admin._id);
    refreshBrandViews();
    return { success: true, message: "Brand moved to trash." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to move this brand to trash." };
  }
}

export async function restoreBrandAction(_previousState, formData) {
  try {
    const admin = await requireAdmin();
    await restoreBrand(String(formData.get("brandId") || ""), admin._id);
    refreshBrandViews();
    return { success: true, message: "Brand restored successfully." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to restore this brand." };
  }
}

export async function permanentlyDeleteBrandAction(_previousState, formData) {
  try {
    await requireAdmin();
    await permanentlyDeleteBrand(String(formData.get("brandId") || ""));
    refreshBrandViews();
    return { success: true, message: "Brand permanently deleted." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to permanently delete this brand." };
  }
}

export async function toggleBrandStatusAction(_previousState, formData) {
  try {
    const admin = await requireAdmin();
    const isActive = formData.get("isActive") === "true";
    await setBrandStatus(String(formData.get("brandId") || ""), isActive, admin._id);
    refreshBrandViews();
    return { success: true, message: isActive ? "Brand is now active." : "Brand has been deactivated." };
  } catch (error) {
    return { success: false, message: error.message || "Unable to update brand status." };
  }
}
