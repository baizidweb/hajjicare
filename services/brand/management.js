import "server-only";

import connectDB from "@/lib/db";
import Brand from "@/models/Brand";
import Product from "@/models/Product";
import { requireAdmin } from "@/lib/auth/require-admin";
import { normalizeBrandInput } from "@/validation/brand";
import { validateObjectId } from "@/validation/common";

export async function getActiveBrands(limit = 12) {
  await connectDB();
  const safeLimit = Math.min(Math.max(Number(limit) || 12, 1), 24);
  return Brand.find({ isActive: true, deletedAt: null }).select("name slug logo").sort({ name: 1 }).limit(safeLimit).lean();
}

export async function getAdminBrands() {
  await requireAdmin();
  await connectDB();
  const [brands, counts] = await Promise.all([
    Brand.find({}).select("name slug description logo banner seoTitle seoDescription isActive deletedAt deletedFromActive restoredAt createdAt updatedAt").sort({ name: 1 }).lean(),
    Product.aggregate([{ $match: { brand: { $ne: null } } }, { $group: { _id: "$brand", count: { $sum: 1 } } }]),
  ]);
  const productCounts = new Map(counts.map((item) => [String(item._id), item.count]));
  return brands.map((brand) => ({
    _id: String(brand._id),
    name: brand.name,
    slug: brand.slug,
    description: brand.description || "",
    logo: brand.logo || "",
    banner: brand.banner || "",
    seoTitle: brand.seoTitle || "",
    seoDescription: brand.seoDescription || "",
    isActive: brand.isActive,
    isDeleted: Boolean(brand.deletedAt),
    deletedAt: brand.deletedAt?.toISOString?.() || null,
    productCount: productCounts.get(String(brand._id)) || 0,
    createdAt: brand.createdAt?.toISOString?.() || null,
    updatedAt: brand.updatedAt?.toISOString?.() || null,
  }));
}

export async function createBrand(input, actorId = null) {
  await requireAdmin();
  await connectDB();
  const data = normalizeBrandInput(input);
  if (await Brand.exists({ slug: data.slug })) throw new Error("That brand slug is already in use.");
  return Brand.create({ ...data, createdBy: actorId || null, updatedBy: actorId || null });
}

export async function updateBrand(brandId, input, actorId = null) {
  await requireAdmin();
  await connectDB();
  if (!validateObjectId(brandId)) throw new Error("Invalid brand.");
  if (!await Brand.exists({ _id: brandId, deletedAt: null })) throw new Error("Brand not found.");
  const data = normalizeBrandInput(input);
  if (await Brand.exists({ slug: data.slug, _id: { $ne: brandId } })) throw new Error("That brand slug is already in use.");
  await Brand.updateOne({ _id: brandId, deletedAt: null }, { $set: { ...data, updatedBy: actorId || null } }, { runValidators: true });
}

export async function setBrandStatus(brandId, isActive, actorId = null) {
  await requireAdmin();
  await connectDB();
  if (!validateObjectId(brandId)) throw new Error("Invalid brand.");
  const result = await Brand.updateOne({ _id: brandId, deletedAt: null }, { $set: { isActive: Boolean(isActive), updatedBy: actorId || null } }, { runValidators: true });
  if (!result.matchedCount) throw new Error("Brand not found.");
}

export async function moveBrandToTrash(brandId, actorId = null) {
  await requireAdmin();
  await connectDB();
  if (!validateObjectId(brandId)) throw new Error("Invalid brand.");
  const brand = await Brand.findOne({ _id: brandId, deletedAt: null }).select("_id isActive").lean();
  if (!brand) throw new Error("Brand not found.");
  const productCount = await Product.countDocuments({ brand: brandId });
  if (productCount) throw new Error("This brand is assigned to products. Reassign those products first.");

  const result = await Brand.updateOne(
    { _id: brandId, deletedAt: null },
    { $set: { deletedAt: new Date(), deletedFromActive: brand.isActive, deletedBy: actorId || null, isActive: false, updatedBy: actorId || null } },
  );
  if (!result.matchedCount) throw new Error("This brand changed before it could be moved to trash.");
}

export async function restoreBrand(brandId, actorId = null) {
  await requireAdmin();
  await connectDB();
  if (!validateObjectId(brandId)) throw new Error("Invalid brand.");
  const brand = await Brand.findOne({ _id: brandId, deletedAt: { $ne: null } }).select("_id deletedFromActive").lean();
  if (!brand) throw new Error("Trashed brand not found.");
  const result = await Brand.updateOne(
    { _id: brandId, deletedAt: { $ne: null } },
    { $set: { isActive: Boolean(brand.deletedFromActive), restoredAt: new Date(), restoredBy: actorId || null, updatedBy: actorId || null }, $unset: { deletedAt: 1, deletedFromActive: 1, deletedBy: 1 } },
  );
  if (!result.matchedCount) throw new Error("This brand changed before it could be restored.");
}

export async function permanentlyDeleteBrand(brandId) {
  await requireAdmin();
  await connectDB();
  if (!validateObjectId(brandId)) throw new Error("Invalid brand.");
  if (!await Brand.exists({ _id: brandId, deletedAt: { $ne: null } })) throw new Error("Move this brand to trash before permanently deleting it.");
  if (await Product.countDocuments({ brand: brandId })) throw new Error("This brand is still assigned to products.");
  await Brand.deleteOne({ _id: brandId, deletedAt: { $ne: null } });
}

export async function getBrandBySlug(slug) {
  await connectDB();
  return Brand.findOne({ slug, isActive: true, deletedAt: null }).select("name slug description logo banner seoTitle seoDescription").lean();
}
