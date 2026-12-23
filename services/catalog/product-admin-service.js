import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Category from "@/models/Category";
import Brand from "@/models/Brand";
import Order from "@/models/Order";
import Review from "@/models/Review";
import { createSlug } from "@/lib/utils/slug";
import { validateObjectId } from "@/lib/validation/common";
import { getPagination } from "@/lib/utils/pagination";

function normalizeProductInput(input = {}) {
  const name = String(input.name ?? "").trim();
  const slug = createSlug(input.slug || name);
  const description = String(input.description ?? "").trim();
  const sku = String(input.sku ?? "").trim().toUpperCase();
  const price = Number(input.price);
  const compareAtPrice = input.compareAtPrice === "" || input.compareAtPrice == null
    ? null
    : Number(input.compareAtPrice);
  const stock = Number(input.stock);
  const lowStockThreshold = Number(input.lowStockThreshold ?? 5);
  const category = String(input.category ?? "").trim();
  const brand = String(input.brand ?? "").trim();
  const status = String(input.status || "draft");
  const isFeatured = input.isFeatured === true || input.isFeatured === "true";
  const isBestSeller = input.isBestSeller === true || input.isBestSeller === "true";
  const isNewArrival = input.isNewArrival === true || input.isNewArrival === "true";
  const seoTitle = String(input.seoTitle ?? "").trim();
  const seoDescription = String(input.seoDescription ?? "").trim();
  const tags = (Array.isArray(input.tags) ? input.tags : String(input.tags ?? "").split(","))
    .map((tag) => String(tag).trim().toLowerCase())
    .filter(Boolean);
  const specifications = (Array.isArray(input.specifications) ? input.specifications : [])
    .map((item) => ({ name: String(item.name ?? "").trim(), value: String(item.value ?? "").trim() }))
    .filter((item) => item.name && item.value);
  const imageUrls = Array.isArray(input.images) ? input.images : [];

  if (name.length < 2 || name.length > 160) throw new Error("Product name must be between 2 and 160 characters.");
  if (!slug || slug.length > 180) throw new Error("Enter a valid product URL slug.");
  if (description.length > 10000) throw new Error("Description cannot exceed 10,000 characters.");
  if (sku.length > 64) throw new Error("SKU cannot exceed 64 characters.");
  if (!Number.isFinite(price) || price <= 0) throw new Error("Enter a valid selling price greater than zero.");
  if (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice < price)) {
    throw new Error("Compare-at price must be greater than or equal to the selling price.");
  }
  if (!Number.isInteger(stock) || stock < 0 || stock > 10000000) throw new Error("Stock must be a whole number between 0 and 10,000,000.");
  if (!Number.isInteger(lowStockThreshold) || lowStockThreshold < 0 || lowStockThreshold > 10000000) throw new Error("Low-stock threshold must be a whole number between 0 and 10,000,000.");
  if (seoTitle.length > 70) throw new Error("SEO title cannot exceed 70 characters.");
  if (seoDescription.length > 160) throw new Error("SEO description cannot exceed 160 characters.");
  if (tags.length > 20 || tags.some((tag) => tag.length > 40)) throw new Error("Add up to 20 tags, with no more than 40 characters each.");
  if (specifications.length > 30 || specifications.some((item) => item.name.length > 80 || item.value.length > 200)) throw new Error("Add up to 30 valid product specifications.");
  if (!validateObjectId(category)) throw new Error("Choose a valid product category.");
  if (brand && !validateObjectId(brand)) throw new Error("Choose a valid product brand.");
  if (!["draft", "active", "archived"].includes(status)) throw new Error("Choose a valid product status.");
  if (imageUrls.length > 8) throw new Error("A product can have up to 8 images.");
  if (imageUrls.some((url) => !/^https?:\/\//i.test(url))) throw new Error("Every product image must use a valid http:// or https:// URL.");

  return {
    name,
    slug,
    description,
    sku: sku || undefined,
    price,
    compareAtPrice,
    stock,
    lowStockThreshold,
    category,
    brand: brand || null,
    images: imageUrls.map((image) => typeof image === "string" ? ({ url: image, alt: name }) : ({ url: image.url, alt: String(image.alt || name).slice(0, 160) })),
    tags: [...new Set(tags)],
    specifications,
    seoTitle,
    seoDescription,
    status,
    isFeatured,
    isBestSeller,
    isNewArrival,
  };
}

async function validateProductRelations(data) {
  const [category, brand] = await Promise.all([
    Category.findById(data.category).select("_id").lean(),
    data.brand ? Brand.findById(data.brand).select("_id").lean() : null,
  ]);

  if (!category) throw new Error("The selected category no longer exists.");
  if (data.brand && !brand) throw new Error("The selected brand no longer exists.");
}

async function ensureUniqueProductFields(data, productId = null) {
  const slugMatch = { slug: data.slug };
  if (productId) slugMatch._id = { $ne: productId };

  const checks = [Product.findOne(slugMatch).select("_id").lean()];
  if (data.sku) {
    const skuMatch = { sku: data.sku };
    if (productId) skuMatch._id = { $ne: productId };
    checks.push(Product.findOne(skuMatch).select("_id").lean());
  }

  const [duplicateSlug, duplicateSku] = await Promise.all(checks);
  if (duplicateSlug) throw new Error("That product URL is already in use.");
  if (duplicateSku) throw new Error("That SKU is already assigned to another product.");
}

async function attachBrandDetails(products) {
  const items = Array.isArray(products) ? products : [products];
  const brandIds = [...new Set(items
    .map((product) => String(product.brand || ""))
    .filter((id) => validateObjectId(id)))];

  const brands = brandIds.length
    ? await Brand.find({ _id: { $in: brandIds } }).select("name").lean()
    : [];
  const brandMap = new Map(brands.map((brand) => [String(brand._id), brand]));

  return items.map((product) => {
    const brandId = String(product.brand || "");
    return {
      ...product,
      brand: validateObjectId(brandId) ? brandMap.get(brandId) || null : null,
    };
  });
}

function serializeProduct(product) {
  const stockQuantity = typeof product.stock === "object" && product.stock !== null
    ? Number(product.stock.quantity || 0)
    : Number(product.stock || 0);
  return {
    _id: String(product._id),
    name: product.name,
    slug: product.slug,
    description: product.description || "",
    sku: product.sku || "",
    price: product.price,
    compareAtPrice: product.compareAtPrice ?? null,
    stock: stockQuantity,
    lowStockThreshold: Number(product.lowStockThreshold ?? (typeof product.stock === "object" && product.stock !== null ? product.stock.lowStockThreshold : 5)),
    category: product.category ? String(product.category._id || product.category) : "",
    categoryName: product.category?.name || "",
    brand: product.brand ? String(product.brand._id || product.brand) : "",
    brandName: product.brand?.name || "",
    images: (product.images || []).map((image) => ({ url: image.url, alt: image.alt || product.name })),
    status: product.status,
    isFeatured: Boolean(product.isFeatured),
    isBestSeller: Boolean(product.isBestSeller),
    isNewArrival: Boolean(product.isNewArrival),
    tags: product.tags || [],
    specifications: (product.specifications || []).map((item) => ({
      name: item.name,
      value: item.value,
    })),
    seoTitle: product.seoTitle || "",
    seoDescription: product.seoDescription || "",
    createdAt: product.createdAt?.toISOString?.() || null,
    updatedAt: product.updatedAt?.toISOString?.() || null,
  };
}

export async function getAdminProducts(options = {}) {
  await connectDB();

  const { page, limit, skip } = getPagination({ page: options.page, limit: options.limit || 10, maxLimit: 50 });
  const query = String(options.query || "").trim().slice(0, 80);
  const status = ["draft", "active", "archived"].includes(options.status) ? options.status : "all";
  const filter = {};

  if (status !== "all") filter.status = status;
  if (query) {
    const escaped = query.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&");
    filter.$or = [
      { name: { $regex: escaped, $options: "i" } },
      { sku: { $regex: escaped, $options: "i" } },
    ];
  }

  const [products, total, totalProducts, activeProducts, draftProducts, lowStockProducts, outOfStockProducts] = await Promise.all([
    Product.find(filter)
      .select("name slug sku price compareAtPrice stock lowStockThreshold category brand images status isFeatured isBestSeller isNewArrival createdAt updatedAt")
      .populate("category", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
    Product.countDocuments(),
    Product.countDocuments({ status: "active" }),
    Product.countDocuments({ status: "draft" }),
    Product.countDocuments({
      status: "active",
      $or: [
        { stock: { $gt: 0, $lte: 5 } },
        {
          $expr: {
            $and: [
              { $isNumber: "$stock" },
              { $gt: ["$stock", 0] },
              { $lte: ["$stock", { $ifNull: ["$lowStockThreshold", 5] }] },
            ],
          },
        },
        {
          $expr: {
            $and: [
              { $gt: [{ $ifNull: ["$stock.quantity", 0] }, 0] },
              {
                $lte: [
                  "$stock.quantity",
                  { $ifNull: ["$stock.lowStockThreshold", 5] },
                ],
              },
            ],
          },
        },
      ],
    }),
    Product.countDocuments({
      status: "active",
      $or: [{ stock: 0 }, { "stock.quantity": 0 }],
    }),
  ]);

  const productsWithBrands = await attachBrandDetails(products);

  return {
    items: productsWithBrands.map(serializeProduct),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    stats: {
      total: totalProducts,
      active: activeProducts,
      drafts: draftProducts,
      lowStock: lowStockProducts,
      outOfStock: outOfStockProducts,
    },
    filters: { query, status },
  };
}

export async function getAdminProductById(productId) {
  await connectDB();
  if (!validateObjectId(productId)) return null;

  const product = await Product.findById(productId)
    .populate("category", "name")
    .lean();

  if (!product) return null;

  const [productWithBrand] = await attachBrandDetails([product]);
  return serializeProduct(productWithBrand);
}

export async function getAdminProductFormOptions() {
  await connectDB();
  const [categories, brands] = await Promise.all([
    Category.find({}).select("name isActive").sort({ name: 1 }).lean(),
    Brand.find({}).select("name isActive").sort({ name: 1 }).lean(),
  ]);

  return {
    categories: categories.map((item) => ({ _id: String(item._id), name: item.name, isActive: item.isActive })),
    brands: brands.map((item) => ({ _id: String(item._id), name: item.name, isActive: item.isActive })),
  };
}

export async function createProduct(input) {
  await connectDB();
  const data = normalizeProductInput(input);
  await validateProductRelations(data);
  await ensureUniqueProductFields(data);
  return Product.create(data);
}

export async function updateProduct(productId, input) {
  await connectDB();
  if (!validateObjectId(productId)) throw new Error("Invalid product.");

  const existing = await Product.findById(productId).select("_id").lean();
  if (!existing) throw new Error("Product not found.");

  const data = normalizeProductInput(input);
  await validateProductRelations(data);
  await ensureUniqueProductFields(data, productId);
  const update = { ...data };
  delete update.sku;
  const updateOperation = { $set: update };
  if (data.sku) updateOperation.$set.sku = data.sku;
  else updateOperation.$unset = { sku: 1 };
  await Product.updateOne({ _id: productId }, updateOperation);
}

export async function setProductStatus(productId, status) {
  await connectDB();
  if (!validateObjectId(productId)) throw new Error("Invalid product.");
  if (!["draft", "active", "archived"].includes(status)) throw new Error("Choose a valid product status.");

  const result = await Product.updateOne({ _id: productId }, { $set: { status } });
  if (!result.matchedCount) throw new Error("Product not found.");
}

export async function deleteProduct(productId) {
  await connectDB();
  if (!validateObjectId(productId)) throw new Error("Invalid product.");

  const product = await Product.findById(productId).select("_id").lean();
  if (!product) throw new Error("Product not found.");

  const [orderCount, reviewCount] = await Promise.all([
    Order.countDocuments({ "items.product": productId }),
    Review.countDocuments({ product: productId }),
  ]);

  if (orderCount || reviewCount) {
    throw new Error("This product has order or review history. Archive it instead to preserve records.");
  }

  await Product.deleteOne({ _id: productId });
}
