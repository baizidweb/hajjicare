import "server-only";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";

export async function getHomepageCategories(limit = 6) {
  await connectDB();

  return Category.find({ isActive: true, showInHomepage: true, parent: null })
    .sort({ sortOrder: 1, name: 1 })
    .limit(limit)
    .select("name slug description image sortOrder")
    .lean();
}

export async function getNavigationCategories(limit = 8) {
  await connectDB();

  return Category.find({ isActive: true, showInNavigation: true, parent: null })
    .sort({ sortOrder: 1, name: 1 })
    .limit(limit)
    .select("name slug sortOrder showInFooter")
    .lean();
}

export async function getFooterCategories(limit = 8) {
  await connectDB();
  return Category.find({ isActive: true, showInFooter: { $ne: false }, parent: null })
    .sort({ sortOrder: 1, name: 1 })
    .limit(limit)
    .select("name slug sortOrder showInFooter")
    .lean();
}

export async function getListingCategories(limit = 100) {
  await connectDB();

  return Category.find({ isActive: true, parent: null })
    .sort({ sortOrder: 1, name: 1 })
    .limit(Math.min(200, Math.max(1, Number(limit) || 100)))
    .select("name slug sortOrder")
    .lean();
}
