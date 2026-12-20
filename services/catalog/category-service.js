import connectDB from "@/lib/db";
import Category from "@/models/Category";

export async function getActiveCategories() {
  await connectDB();
  return Category.find({ isActive: true })
    .select("name slug image parent sortOrder")
    .sort({ sortOrder: 1, name: 1 })
    .lean();
}

export async function getCategoryBySlug(slug) {
  await connectDB();
  return Category.findOne({ slug, isActive: true }).lean();
}
