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

export async function getHomepageProducts({
  filter = {},
  limit = 8,
} = {}) {
  await connectDB();

  const activeCategoryIds = await Category.find({ isActive: true }).distinct(
    "_id"
  );
  const safeLimit = Math.min(48, Math.max(1, Number(limit) || 8));
  const query = { status: "active", ...filter };

  if (query.category) {
    const isActiveCategory = activeCategoryIds.some(
      (id) => String(id) === String(query.category)
    );

    if (!isActiveCategory) return [];
  } else {
    query.category = { $in: activeCategoryIds };
  }

  return Product.find(query)
    .sort({ createdAt: -1, name: 1 })
    .limit(safeLimit)
    .select(PUBLIC_FIELDS)
    .populate({
      path: "category",
      match: { isActive: true },
      select: "name slug isActive",
    })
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
} = {}) {
  await connectDB();

  const activeCategoryIds = await Category.find({ isActive: true }).distinct(
    "_id"
  );
  const filter = { status: "active" };
  const normalizedSearch = String(search || "").trim().slice(0, 100);
  const safeLimit = Math.min(48, Math.max(1, Number(limit) || 12));
  const safePage = Math.min(1000, Math.max(1, Number(page) || 1));

  if (category) {
    if (
      !mongoose.isValidObjectId(category) ||
      !activeCategoryIds.some((id) => String(id) === String(category))
    ) {
      return emptyProductPage();
    }

    filter.category = category;
  } else {
    filter.category = { $in: activeCategoryIds };
  }

  if (normalizedSearch) {
    filter.$text = { $search: normalizedSearch };
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_low: { price: 1 },
    price_high: { price: -1 },
    name: { name: 1 },
  };

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort(sortMap[sort] || sortMap.newest)
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .select(PUBLIC_FIELDS)
      .populate({
        path: "category",
        match: { isActive: true },
        select: "name slug",
      })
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

  const product = await Product.findOne({
    slug,
    status: "active",
  })
    .select(PUBLIC_FIELDS)
    .populate({
      path: "category",
      match: { isActive: true },
      select: "name slug",
    })
    .lean();

  return product?.category ? product : null;
}
