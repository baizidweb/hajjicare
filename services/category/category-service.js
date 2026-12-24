import connectDB from "@/lib/db";
import Category from "@/models/Category";
import Product from "@/models/Product";
import { createSlug } from "@/lib/utils/slug";
import { validateObjectId } from "@/lib/validation/common";

function normalizeCategoryInput(input = {}) {
  const name = String(input.name ?? "").trim();
  const slug = createSlug(input.slug || name);
  const description = String(input.description ?? "").trim();
  const image = String(input.image ?? "").trim();
  const seoTitle = String(input.seoTitle ?? "").trim();
  const seoDescription = String(input.seoDescription ?? "").trim();
  const parent = String(input.parent ?? "").trim();
  const sortOrder = Number(input.sortOrder ?? 0);

  if (name.length < 2 || name.length > 100) {
    throw new Error("Category name must be between 2 and 100 characters.");
  }
  if (!slug || slug.length > 120) {
    throw new Error("Enter a valid category slug.");
  }
  if (description.length > 500) {
    throw new Error("Description cannot exceed 500 characters.");
  }
  if (seoTitle.length > 70) {
    throw new Error("SEO title cannot exceed 70 characters.");
  }
  if (seoDescription.length > 160) {
    throw new Error("SEO description cannot exceed 160 characters.");
  }
  if (image && !/^https?:\/\//i.test(image)) {
    throw new Error("Image URL must start with http:// or https://.");
  }
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 9999) {
    throw new Error("Sort order must be a whole number between 0 and 9999.");
  }

  return { name, slug, description, image, seoTitle, seoDescription, parent: parent || null, sortOrder };
}

async function validateParent(parentId, categoryId = null) {
  if (!parentId) return null;
  if (!validateObjectId(parentId) || parentId === categoryId) {
    throw new Error("Choose a valid parent category.");
  }

  const parent = await Category.findById(parentId).select("_id parent").lean();
  if (!parent || parent.parent) {
    throw new Error("Choose an existing top-level category as the parent.");
  }

  return parent._id;
}

export async function getActiveCategories() {
  await connectDB();

  return Category.find({ isActive: true })
    .select("name slug parent")
    .sort({ sortOrder: 1, name: 1 })
    .lean();
}

export async function getAdminCategories() {
  await connectDB();

  const [categories, productCounts] = await Promise.all([
    Category.find({})
      .select("name slug description image seoTitle seoDescription parent isActive sortOrder createdAt updatedAt")
      .sort({ sortOrder: 1, name: 1 })
      .lean(),
    Product.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]),
  ]);

  const counts = new Map(productCounts.map((item) => [String(item._id), item.count]));

  return categories.map((category) => ({
    _id: String(category._id),
    name: category.name,
    slug: category.slug,
    description: category.description || "",
    image: category.image || "",
    seoTitle: category.seoTitle || "",
    seoDescription: category.seoDescription || "",
    parent: category.parent ? String(category.parent) : null,
    isActive: category.isActive,
    sortOrder: category.sortOrder,
    productCount: counts.get(String(category._id)) || 0,
    createdAt: category.createdAt?.toISOString?.() || null,
  }));
}

export async function createCategory(input) {
  await connectDB();
  const data = normalizeCategoryInput(input);
  data.parent = await validateParent(data.parent);

  const existing = await Category.findOne({ slug: data.slug }).select("_id").lean();
  if (existing) throw new Error("That category slug is already in use.");

  return Category.create(data);
}

export async function updateCategory(categoryId, input) {
  await connectDB();
  if (!validateObjectId(categoryId)) throw new Error("Invalid category.");

  const current = await Category.findById(categoryId).select("_id").lean();
  if (!current) throw new Error("Category not found.");

  const data = normalizeCategoryInput(input);
  data.parent = await validateParent(data.parent, categoryId);

  if (data.parent) {
    const hasChildren = await Category.exists({ parent: categoryId });
    if (hasChildren) throw new Error("Move or remove this category's child categories before changing its parent.");
  }

  const duplicate = await Category.findOne({
    slug: data.slug,
    _id: { $ne: categoryId },
  }).select("_id").lean();
  if (duplicate) throw new Error("That category slug is already in use.");

  await Category.updateOne({ _id: categoryId }, { $set: data });
}

export async function setCategoryStatus(categoryId, isActive) {
  await connectDB();
  if (!validateObjectId(categoryId)) throw new Error("Invalid category.");

  const category = await Category.findById(categoryId).select("_id parent").lean();
  if (!category) throw new Error("Category not found.");

  if (!isActive) {
    const activeChildren = await Category.countDocuments({ parent: categoryId, isActive: true });
    if (activeChildren) {
      throw new Error("Deactivate the child categories first.");
    }
  }

  await Category.updateOne({ _id: categoryId }, { $set: { isActive: Boolean(isActive) } });
}

export async function deleteCategory(categoryId) {
  await connectDB();
  if (!validateObjectId(categoryId)) throw new Error("Invalid category.");

  const category = await Category.findById(categoryId).select("_id").lean();
  if (!category) throw new Error("Category not found.");

  const [childCount, productCount] = await Promise.all([
    Category.countDocuments({ parent: categoryId }),
    Product.countDocuments({ category: categoryId }),
  ]);

  if (childCount) throw new Error("This category has child categories. Move or delete them first.");
  if (productCount) throw new Error("This category is assigned to products. Reassign those products first.");

  await Category.deleteOne({ _id: categoryId });
}


export async function getCategoryCollectionBySlug(slug) {
  await connectDB();

  const category = await Category.findOne({ slug, isActive: true })
    .select("name slug description image seoTitle seoDescription")
    .lean();

  if (!category) return null;

  const subcategories = await Category.find({
    parent: category._id,
    isActive: true,
  })
    .select("name slug image")
    .sort({ sortOrder: 1, name: 1 })
    .lean();

  const categoryIds = [category._id, ...subcategories.map((item) => item._id)];
  const filter = { status: "active", category: { $in: categoryIds } };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .select("name slug price compareAtPrice images")
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(24)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return {
    category: {
      name: category.name,
      slug: category.slug,
      description: category.description || "",
      image: category.image || "",
      seoTitle: category.seoTitle || "",
      seoDescription: category.seoDescription || "",
    },
    subcategories: subcategories.map((item) => ({
      name: item.name,
      slug: item.slug,
    })),
    products,
    total,
  };
}
