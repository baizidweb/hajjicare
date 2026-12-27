import connectDB from "@/lib/db";
import Brand from "@/models/Brand";
import Product from "@/models/Product";
import { createSlug } from "@/utils/slug";
import { validateObjectId } from "@/validation/common";

function normalizeBrandInput(input = {}) {
  const name = String(input.name || "").trim();
  const slug = createSlug(input.slug || name);
  const description = String(input.description || "").trim();
  const logo = String(input.logo || "").trim();

  if (name.length < 2 || name.length > 100)
    throw new Error("Brand name must be between 2 and 100 characters.");
  if (!slug || slug.length > 120) throw new Error("Enter a valid brand slug.");
  if (description.length > 500)
    throw new Error("Description cannot exceed 500 characters.");
  if (logo && !/^https?:\/\//i.test(logo))
    throw new Error("Logo URL must start with http:// or https://.");

  return { name, slug, description, logo };
}

export async function getActiveBrands(limit = 12) {
  await connectDB();

  const safeLimit = Math.min(Math.max(Number(limit) || 12, 1), 24);
  return Brand.find({ isActive: true })
    .select("name slug logo")
    .sort({ name: 1 })
    .limit(safeLimit)
    .lean();
}

export async function getAdminBrands() {
  await connectDB();
  const [brands, counts] = await Promise.all([
    Brand.find({})
      .select("name slug description logo isActive createdAt")
      .sort({ name: 1 })
      .lean(),
    Product.aggregate([
      { $match: { brand: { $ne: null } } },
      { $group: { _id: "$brand", count: { $sum: 1 } } },
    ]),
  ]);
  const productCounts = new Map(
    counts.map((item) => [String(item._id), item.count]),
  );
  return brands.map((brand) => ({
    _id: String(brand._id),
    name: brand.name,
    slug: brand.slug,
    description: brand.description || "",
    logo: brand.logo || "",
    isActive: brand.isActive,
    productCount: productCounts.get(String(brand._id)) || 0,
    createdAt: brand.createdAt?.toISOString?.() || null,
  }));
}

export async function createBrand(input) {
  await connectDB();
  const data = normalizeBrandInput(input);
  const duplicate = await Brand.findOne({ slug: data.slug })
    .select("_id")
    .lean();
  if (duplicate) throw new Error("That brand slug is already in use.");
  return Brand.create(data);
}

export async function updateBrand(brandId, input) {
  await connectDB();
  if (!validateObjectId(brandId)) throw new Error("Invalid brand.");
  const brand = await Brand.findById(brandId).select("_id").lean();
  if (!brand) throw new Error("Brand not found.");
  const data = normalizeBrandInput(input);
  const duplicate = await Brand.findOne({
    slug: data.slug,
    _id: { $ne: brandId },
  })
    .select("_id")
    .lean();
  if (duplicate) throw new Error("That brand slug is already in use.");
  await Brand.updateOne({ _id: brandId }, { $set: data });
}

export async function setBrandStatus(brandId, isActive) {
  await connectDB();
  if (!validateObjectId(brandId)) throw new Error("Invalid brand.");
  const brand = await Brand.findById(brandId).select("_id").lean();
  if (!brand) throw new Error("Brand not found.");
  await Brand.updateOne(
    { _id: brandId },
    { $set: { isActive: Boolean(isActive) } },
  );
}

export async function deleteBrand(brandId) {
  await connectDB();
  if (!validateObjectId(brandId)) throw new Error("Invalid brand.");
  const brand = await Brand.findById(brandId).select("_id").lean();
  if (!brand) throw new Error("Brand not found.");
  const productCount = await Product.countDocuments({ brand: brandId });
  if (productCount)
    throw new Error(
      "This brand is assigned to products. Reassign those products first.",
    );
  await Brand.deleteOne({ _id: brandId });
}

export async function getBrandBySlug(slug) {
  await connectDB();
  return Brand.findOne({ slug, isActive: true })
    .select("name slug description logo")
    .lean();
}
