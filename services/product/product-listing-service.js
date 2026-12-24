import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Category from "@/models/Category";
import Brand from "@/models/Brand";
import { getPagination } from "@/utils/pagination";

const SORTS = {
  featured: { isFeatured: -1, createdAt: -1 },
  newest: { createdAt: -1 },
  "price-asc": { price: 1, createdAt: -1 },
  "price-desc": { price: -1, createdAt: -1 },
  name: { name: 1 },
};

export async function getProductFilters() {
  await connectDB();
  const [categories, brands, priceStats] = await Promise.all([
    Category.find({ isActive: true })
      .select("name slug parent")
      .sort({ sortOrder: 1, name: 1 })
      .lean(),
    Brand.find({ isActive: true }).select("name slug").sort({ name: 1 }).lean(),
    Product.aggregate([
      { $match: { status: "active", deletedAt: null } },
      { $group: { _id: null, maxPrice: { $max: "$price" } } },
    ]),
  ]);
  return {
    categories: categories.map((item) => ({
      name: item.name,
      slug: item.slug,
      parent: item.parent ? String(item.parent) : null,
    })),
    brands: brands.map((item) => ({ name: item.name, slug: item.slug })),
    maxPrice: Math.max(
      1000,
      Math.ceil((priceStats[0]?.maxPrice || 50000) / 1000) * 1000,
    ),
  };
}

export async function getProductListing(options = {}) {
  await connectDB();
  const { page, limit, skip } = getPagination({
    page: options.page,
    limit: options.limit || 24,
    maxLimit: 48,
  });
  const filter = { status: "active", deletedAt: null };

  const categorySlugs = (
    Array.isArray(options.category)
      ? options.category
      : options.category
        ? [options.category]
        : []
  ).slice(0, 20);
  if (categorySlugs.length) {
    const selected = await Category.find({
      slug: { $in: categorySlugs },
      isActive: true,
    })
      .select("_id")
      .lean();
    const selectedIds = selected.map((item) => item._id);
    const children = await Category.find({
      parent: { $in: selectedIds },
      isActive: true,
    })
      .select("_id")
      .lean();
    filter.category = {
      $in: [...selectedIds, ...children.map((item) => item._id)],
    };
  }

  const brandSlugs = (
    Array.isArray(options.brand)
      ? options.brand
      : options.brand
        ? [options.brand]
        : []
  ).slice(0, 20);
  if (brandSlugs.length) {
    const selectedBrands = await Brand.find({
      slug: { $in: brandSlugs },
      isActive: true,
    })
      .select("_id")
      .lean();
    filter.brand = { $in: selectedBrands.map((item) => item._id) };
  }

  const minPrice = Number(options.minPrice);
  const maxPrice = Number(options.maxPrice);
  const priceFilter = {};

  if (Number.isFinite(minPrice) && minPrice > 0) {
    priceFilter.$gte = Math.min(minPrice, 10000000);
  }
  if (Number.isFinite(maxPrice) && maxPrice >= 0) {
    priceFilter.$lte = Math.min(maxPrice, 10000000);
  }
  if (Object.keys(priceFilter).length) filter.price = priceFilter;

  const query = String(options.q || "")
    .trim()
    .slice(0, 80);
  if (query)
    filter.name = {
      $regex: query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      $options: "i",
    };

  const sort = SORTS[options.sort] || SORTS.featured;
  const [products, total] = await Promise.all([
    Product.find(filter)
      .select(
        "name slug price compareAtPrice images stock reservedStock brand category createdAt isFeatured",
      )
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: products.map((item) => {
      const onHand =
        typeof item.stock === "object" && item.stock !== null
          ? Number(item.stock.quantity || 0)
          : Number(item.stock || 0);
      const available = Math.max(0, onHand - Number(item.reservedStock || 0));
      const { reservedStock, ...publicProduct } = item;
      return {
        ...publicProduct,
        stock: available,
        _id: String(item._id),
        brand: item.brand ? String(item.brand) : null,
        category: item.category ? String(item.category) : null,
      };
    }),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}
