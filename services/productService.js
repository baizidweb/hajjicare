import "server-only";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import mongoose from "mongoose";
const PUBLIC_FIELDS = "name slug shortDescription description images price compareAtPrice currency category stock isFeatured isBestSeller isNewArrival specifications seo createdAt sku";
export async function getHomepageProducts({ filter = {}, limit = 8 } = {}) { await connectDB(); return Product.find({ status: "active", ...filter }).sort({ createdAt: -1, name: 1 }).limit(limit).select(PUBLIC_FIELDS).populate({ path: "category", select: "name slug isActive" }).lean(); }
export async function getFeaturedProducts(limit = 8) { return getHomepageProducts({ filter: { isFeatured: true }, limit }); }
export async function getBestSellerProducts(limit = 4) { return getHomepageProducts({ filter: { isBestSeller: true }, limit }); }
export async function getNewArrivalProducts(limit = 4) { return getHomepageProducts({ filter: { isNewArrival: true }, limit }); }
export async function getProducts({ search = "", category = "", sort = "newest", page = 1, limit = 12 } = {}) { await connectDB(); const filter = { status: "active" }; search = String(search).trim().slice(0, 100); limit = Math.min(48, Math.max(1, Number(limit) || 12)); if (category) { if (!mongoose.isValidObjectId(category)) return { items: [], total: 0, page: 1, pages: 0 }; filter.category = category; } if (search.trim()) filter.$text = { $search: search.trim() }; const sortMap = { newest: { createdAt: -1 }, price_low: { price: 1 }, price_high: { price: -1 }, name: { name: 1 } }; const safePage = Math.min(1000, Math.max(1, Number(page) || 1)); const [items, total] = await Promise.all([Product.find(filter).sort(sortMap[sort] || sortMap.newest).skip((safePage - 1) * limit).limit(limit).select(PUBLIC_FIELDS).populate("category", "name slug").lean(), Product.countDocuments(filter)]); return { items, total, page: safePage, pages: Math.ceil(total / limit) }; }
export async function getProductBySlug(slug) { await connectDB(); return Product.findOne({ slug, status: "active" }).select(PUBLIC_FIELDS).populate("category", "name slug").lean(); }
