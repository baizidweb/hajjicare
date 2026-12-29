import { createSlug } from "@/utils/slug";
import { validateHttpUrl } from "@/validation/common";

export function normalizeBrandInput(input = {}) {
  const name = String(input.name ?? "").trim();
  const slug = createSlug(input.slug || name);
  const description = String(input.description ?? "").trim();
  const logo = String(input.logo ?? "").trim();
  const banner = String(input.banner ?? "").trim();
  const seoTitle = String(input.seoTitle ?? "").trim();
  const seoDescription = String(input.seoDescription ?? "").trim();

  if (name.length < 2 || name.length > 100) throw new Error("Brand name must be between 2 and 100 characters.");
  if (!slug || slug.length > 120) throw new Error("Enter a valid brand slug.");
  if (description.length > 500) throw new Error("Description cannot exceed 500 characters.");
  if (seoTitle.length > 70) throw new Error("SEO title cannot exceed 70 characters.");
  if (seoDescription.length > 160) throw new Error("SEO description cannot exceed 160 characters.");
  if (!validateHttpUrl(logo)) throw new Error("Brand logo must be a valid HTTP or HTTPS URL.");
  if (!validateHttpUrl(banner)) throw new Error("Brand banner must be a valid HTTP or HTTPS URL.");

  return { name, slug, description, logo, banner, seoTitle, seoDescription };
}
