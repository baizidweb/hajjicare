import { createSlug } from "@/utils/slug";
import { validateObjectId } from "@/validation/common";

export const productStatuses = ["draft", "active", "archived"];

export function normalizeProductInput(input = {}) {
  const name = String(input.name ?? "").trim();
  const slug = createSlug(input.slug || name);
  const description = String(input.description ?? "").trim();
  const sku = String(input.sku ?? "")
    .trim()
    .toUpperCase();
  const price = Number(input.price);
  const compareAtPrice =
    input.compareAtPrice === "" || input.compareAtPrice == null
      ? null
      : Number(input.compareAtPrice);
  const stock = Number(input.stock);
  const lowStockThreshold = Number(input.lowStockThreshold ?? 5);
  const category = String(input.category ?? "").trim();
  const brand = String(input.brand ?? "").trim();
  const status = String(input.status || "draft");
  const isFeatured = input.isFeatured === true || input.isFeatured === "true";
  const isBestSeller =
    input.isBestSeller === true || input.isBestSeller === "true";
  const isNewArrival =
    input.isNewArrival === true || input.isNewArrival === "true";
  const seoTitle = String(input.seoTitle ?? "").trim();
  const seoDescription = String(input.seoDescription ?? "").trim();
  const tags = (
    Array.isArray(input.tags) ? input.tags : String(input.tags ?? "").split(",")
  )
    .map((tag) => String(tag).trim().toLowerCase())
    .filter(Boolean);
  const specifications = (
    Array.isArray(input.specifications) ? input.specifications : []
  )
    .map((item) => ({
      name: String(item.name ?? "").trim(),
      value: String(item.value ?? "").trim(),
    }))
    .filter((item) => item.name && item.value);
  const imageItems = Array.isArray(input.images) ? input.images : [];

  if (name.length < 2 || name.length > 160)
    throw new Error("Product name must be between 2 and 160 characters.");
  if (!slug || slug.length > 180)
    throw new Error("Enter a valid product URL slug.");
  if (description.length > 10000)
    throw new Error("Description cannot exceed 10,000 characters.");
  if (sku.length > 64) throw new Error("SKU cannot exceed 64 characters.");
  if (!Number.isFinite(price) || price <= 0)
    throw new Error("Enter a valid selling price greater than zero.");
  if (
    compareAtPrice !== null &&
    (!Number.isFinite(compareAtPrice) || compareAtPrice < price)
  ) {
    throw new Error(
      "Compare-at price must be greater than or equal to the selling price.",
    );
  }
  if (!Number.isInteger(stock) || stock < 0 || stock > 10000000)
    throw new Error("Stock must be a whole number between 0 and 10,000,000.");
  if (
    !Number.isInteger(lowStockThreshold) ||
    lowStockThreshold < 0 ||
    lowStockThreshold > 10000000
  )
    throw new Error(
      "Low-stock threshold must be a whole number between 0 and 10,000,000.",
    );
  if (seoTitle.length > 70)
    throw new Error("SEO title cannot exceed 70 characters.");
  if (seoDescription.length > 160)
    throw new Error("SEO description cannot exceed 160 characters.");
  if (tags.length > 20 || tags.some((tag) => tag.length > 40))
    throw new Error("Add up to 20 tags, with no more than 40 characters each.");
  if (
    specifications.length > 30 ||
    specifications.some(
      (item) => item.name.length > 80 || item.value.length > 200,
    )
  )
    throw new Error("Add up to 30 valid product specifications.");
  if (!validateObjectId(category))
    throw new Error("Choose a valid product category.");
  if (brand && !validateObjectId(brand))
    throw new Error("Choose a valid product brand.");
  if (!productStatuses.includes(status))
    throw new Error("Choose a valid product status.");
  if (imageItems.length > 8)
    throw new Error("A product can have up to 8 images.");

  const images = imageItems.map((image) => {
    const url = String(
      typeof image === "string" ? image : image?.url || "",
    ).trim();
    let parsedUrl;
    try {
      parsedUrl = new URL(url);
    } catch {
      throw new Error("Every product image must use a valid public URL.");
    }
    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      throw new Error("Product images must use HTTP or HTTPS URLs.");
    }
    return {
      url,
      alt: String(typeof image === "string" ? name : image?.alt || name)
        .trim()
        .slice(0, 160),
    };
  });

  if (new Set(images.map((image) => image.url)).size !== images.length) {
    throw new Error("Remove duplicate product image URLs.");
  }

  return {
    name,
    slug,
    description,
    sku: sku || undefined,
    price,
    compareAtPrice,
    stock,
    lowStockThreshold,
    category,
    brand: brand || null,
    images,
    tags: [...new Set(tags)],
    specifications,
    seoTitle,
    seoDescription,
    status,
    isFeatured,
    isBestSeller,
    isNewArrival,
  };
}
