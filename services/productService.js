import "server-only";

import mongoose from "mongoose";

import { connectDB } from "../lib/mongodb.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";

const PUBLIC_FIELDS =
  "name slug shortDescription description images price compareAtPrice currency category stock isFeatured isBestSeller isNewArrival specifications seo createdAt sku";

function emptyProductPage(page = 1) {
  return { items: [], total: 0, page, pages: 0 };
}

export async function getHomepageProducts({ filter = {}, limit = 8 } = {}) {
  await connectDB();

  const activeCategoryIds = await Category.find({ isActive: true }).distinct("_id");
  const safeLimit = Math.min(48, Math.max(1, Number(limit) || 8));
  const query = { status: "active", ...filter };

  if (query.category) {
    const isActiveCategory = activeCategoryIds.some((id) => String(id) === String(query.category));
    if (!isActiveCategory) return [];
  } else {
    query.category = { $in: activeCategoryIds };
  }

  return Product.find(query)
    .sort({ createdAt: -1, name: 1 })
    .limit(safeLimit)
    .select(PUBLIC_FIELDS)
    .populate({ path: "category", match: { isActive: true }, select: "name slug isActive" })
    .lean();
}

export async function getFeaturedProducts(limit = 8) {
  return getHomepageProducts({ filter: { isFeatured: true }, limit });
}

export async function getBestSellerProducts(limit = 4) {
  return getHomepageProducts({ filter: { isBestSeller: true }, limit });
}

export async function getNewArrivalProducts(limit = 4) {
  return getHomepageProducts({ filter: { isNewArrival: true }, limit });
}

export async function getProducts({
  search = "",
  category = "",
  sort = "newest",
  page = 1,
  limit = 12,
  minPrice = "",
  maxPrice = "",
  inStock = false,
  featured = false,
} = {}) {
  await connectDB();

  const activeCategories = await Category.find({ isActive: true }).select("_id slug").lean();
  const filter = { status: "active" };
  const normalizedSearch = String(search || "").trim().slice(0, 100);
  const safeLimit = Math.min(48, Math.max(1, Number(limit) || 12));
  const safePage = Math.min(1000, Math.max(1, Number(page) || 1));

  if (category) {
    const selectedCategory = activeCategories.find(
      (item) => String(item._id) === String(category) || item.slug === String(category)
    );
    if (!selectedCategory) return emptyProductPage(safePage);
    filter.category = selectedCategory._id;
  } else {
    filter.category = { $in: activeCategories.map((item) => item._id) };
  }

  if (normalizedSearch) filter.$text = { $search: normalizedSearch };

  const minimum = minPrice === "" ? null : Number(minPrice);
  const maximum = maxPrice === "" ? null : Number(maxPrice);
  if (minimum !== null || maximum !== null) {
    filter.price = {};
    if (Number.isFinite(minimum) && minimum >= 0) filter.price.$gte = minimum;
    if (Number.isFinite(maximum) && maximum >= 0) filter.price.$lte = maximum;
    if (!Object.keys(filter.price).length) delete filter.price;
  }
  if (inStock) filter["stock.quantity"] = { $gt: 0 };
  if (featured) filter.isFeatured = true;

  const sortMap = {
    newest: { createdAt: -1 },
    price_low: { price: 1 },
    price_high: { price: -1 },
    name: { name: 1 },
    popular: { isBestSeller: -1, createdAt: -1 },
  };

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort(sortMap[sort] || sortMap.newest)
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .select(PUBLIC_FIELDS)
      .populate({ path: "category", match: { isActive: true }, select: "name slug" })
      .lean(),
    Product.countDocuments(filter),
  ]);

  return {
    items: items.filter((item) => item.category),
    total,
    page: safePage,
    pages: Math.ceil(total / safeLimit),
  };
}

export async function getProductBySlug(slug) {
  await connectDB();

  const product = await Product.findOne({ slug, status: "active" })
    .select(PUBLIC_FIELDS)
    .populate({ path: "category", match: { isActive: true }, select: "name slug" })
    .lean();

  return product?.category ? product : null;
}
