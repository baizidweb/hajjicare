"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  createBrand,
  deleteBrand,
  setBrandStatus,
  updateBrand,
} from "@/services/brand/brand-service";

function readBrandForm(formData) {
  return {
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    logo: formData.get("logo"),
  };
}

function refreshBrandViews() {
  revalidatePath("/admin/brands");
  revalidatePath("/admin");
  revalidatePath("/", "layout");
}

export async function saveBrandAction(_previousState, formData) {
  try {
    await requireAdmin();
    const brandId = String(formData.get("brandId") || "");
    const input = readBrandForm(formData);
    if (brandId) await updateBrand(brandId, input);
    else await createBrand(input);
    refreshBrandViews();
    return {
      success: true,
      message: brandId
        ? "Brand updated successfully."
        : "Brand created successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Unable to save this brand.",
    };
  }
}

export async function deleteBrandAction(_previousState, formData) {
  try {
    await requireAdmin();
    await deleteBrand(String(formData.get("brandId") || ""));
    refreshBrandViews();
    return { success: true, message: "Brand deleted successfully." };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Unable to delete this brand.",
    };
  }
}

export async function toggleBrandStatusAction(_previousState, formData) {
  try {
    await requireAdmin();
    const isActive = formData.get("isActive") === "true";
    await setBrandStatus(String(formData.get("brandId") || ""), isActive);
    refreshBrandViews();
    return {
      success: true,
      message: isActive
        ? "Brand is now active."
        : "Brand has been deactivated.",
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Unable to update brand status.",
    };
  }
}
