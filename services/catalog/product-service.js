import connectDB from "@/lib/db";
import Product from "@/models/Product";
import { getPagination } from "@/lib/utils/pagination";

export async function getActiveProducts(options = {}) {
  await connectDB();
  const { page, limit, skip } = getPagination(options);
  const filter = { status: "active" };

  const [items, total] = await Promise.all([
    Product.find(filter).select("-__v").sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getFeaturedProducts(limit = 8) {
  await connectDB();
  const safeLimit = Math.min(Math.max(Number(limit) || 8, 1), 24);
  return Product.find({ status: "active", isFeatured: true })
    .select("name slug price compareAtPrice images")
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .lean();
}

export async function getProductBySlug(slug) {
  await connectDB();
  return Product.findOne({ slug, status: "active" }).lean();
}
