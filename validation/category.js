import { createSlug } from "@/utils/slug";
import { validateHttpUrl, validateObjectId } from "@/validation/common";

export function normalizeCategoryInput(input = {}) {
  const name = String(input.name ?? "").trim();
  const slug = createSlug(input.slug || name);
  const description = String(input.description ?? "").trim();
  const image = String(input.image ?? "").trim();
  const seoTitle = String(input.seoTitle ?? "").trim();
  const seoDescription = String(input.seoDescription ?? "").trim();
  const parent = String(input.parent ?? "").trim();
  const sortOrder = Number(input.sortOrder ?? 0);

  if (name.length < 2 || name.length > 100) throw new Error("Category name must be between 2 and 100 characters.");
  if (!slug || slug.length > 120) throw new Error("Enter a valid category slug.");
  if (description.length > 500) throw new Error("Description cannot exceed 500 characters.");
  if (seoTitle.length > 70) throw new Error("SEO title cannot exceed 70 characters.");
  if (seoDescription.length > 160) throw new Error("SEO description cannot exceed 160 characters.");
  if (!validateHttpUrl(image)) throw new Error("Category image must be a valid HTTP or HTTPS URL.");
  if (parent && !validateObjectId(parent)) throw new Error("Choose a valid parent category.");
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 9999) throw new Error("Sort order must be a whole number between 0 and 9999.");

  return { name, slug, description, image, seoTitle, seoDescription, parent: parent || null, sortOrder };
}
