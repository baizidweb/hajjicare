import "server-only";

import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Category from "@/models/Category";
import Brand from "@/models/Brand";
import Order from "@/models/Order";
import Review from "@/models/Review";
import InventoryTransaction from "@/models/InventoryTransaction";
import { createSlug } from "@/utils/slug";
import { validateObjectId } from "@/validation/common";
import { getPagination } from "@/utils/pagination";
import { requireAdmin } from "@/lib/auth/require-admin";

const productStatuses = ["draft", "active", "archived"];

function normalizeProductInput(input = {}) {
  const name = String(input.name ?? "").trim();
  const slug = createSlug(input.slug || name);
  const description = String(input.description ?? "").trim();
  const sku = String(input.sku ?? "")
    .trim()
    .toUpperCase();
  const price = Number(input.price);
  const compareAtPrice =
    input.compareAtPrice === "" || input.compareAtPrice == null
      ? null
      : Number(input.compareAtPrice);
  const stock = Number(input.stock);
  const lowStockThreshold = Number(input.lowStockThreshold ?? 5);
  const category = String(input.category ?? "").trim();
  const brand = String(input.brand ?? "").trim();
  const status = String(input.status || "draft");
  const isFeatured = input.isFeatured === true || input.isFeatured === "true";
  const isBestSeller =
    input.isBestSeller === true || input.isBestSeller === "true";
  const isNewArrival =
    input.isNewArrival === true || input.isNewArrival === "true";
  const seoTitle = String(input.seoTitle ?? "").trim();
  const seoDescription = String(input.seoDescription ?? "").trim();
  const tags = (
    Array.isArray(input.tags) ? input.tags : String(input.tags ?? "").split(",")
  )
    .map((tag) => String(tag).trim().toLowerCase())
    .filter(Boolean);
  const specifications = (
    Array.isArray(input.specifications) ? input.specifications : []
  )
    .map((item) => ({
      name: String(item.name ?? "").trim(),
      value: String(item.value ?? "").trim(),
    }))
    .filter((item) => item.name && item.value);
  const imageItems = Array.isArray(input.images) ? input.images : [];

  if (name.length < 2 || name.length > 160)
    throw new Error("Product name must be between 2 and 160 characters.");
  if (!slug || slug.length > 180)
    throw new Error("Enter a valid product URL slug.");
  if (description.length > 10000)
    throw new Error("Description cannot exceed 10,000 characters.");
  if (sku.length > 64) throw new Error("SKU cannot exceed 64 characters.");
  if (!Number.isFinite(price) || price <= 0)
    throw new Error("Enter a valid selling price greater than zero.");
  if (
    compareAtPrice !== null &&
    (!Number.isFinite(compareAtPrice) || compareAtPrice < price)
  ) {
    throw new Error(
      "Compare-at price must be greater than or equal to the selling price.",
    );
  }
  if (!Number.isInteger(stock) || stock < 0 || stock > 10000000)
    throw new Error("Stock must be a whole number between 0 and 10,000,000.");
  if (
    !Number.isInteger(lowStockThreshold) ||
    lowStockThreshold < 0 ||
    lowStockThreshold > 10000000
  )
    throw new Error(
      "Low-stock threshold must be a whole number between 0 and 10,000,000.",
    );
  if (seoTitle.length > 70)
    throw new Error("SEO title cannot exceed 70 characters.");
  if (seoDescription.length > 160)
    throw new Error("SEO description cannot exceed 160 characters.");
  if (tags.length > 20 || tags.some((tag) => tag.length > 40))
    throw new Error("Add up to 20 tags, with no more than 40 characters each.");
  if (
    specifications.length > 30 ||
    specifications.some(
      (item) => item.name.length > 80 || item.value.length > 200,
    )
  )
    throw new Error("Add up to 30 valid product specifications.");
  if (!validateObjectId(category))
    throw new Error("Choose a valid product category.");
  if (brand && !validateObjectId(brand))
    throw new Error("Choose a valid product brand.");
  if (!productStatuses.includes(status))
    throw new Error("Choose a valid product status.");
  if (imageItems.length > 8)
    throw new Error("A product can have up to 8 images.");

  const images = imageItems.map((image) => {
    const url = String(
      typeof image === "string" ? image : image?.url || "",
    ).trim();
    let parsedUrl;
    try {
      parsedUrl = new URL(url);
    } catch {
      throw new Error("Every product image must use a valid public URL.");
    }
    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      throw new Error("Product images must use HTTP or HTTPS URLs.");
    }
    return {
      url,
      alt: String(typeof image === "string" ? name : image?.alt || name)
        .trim()
        .slice(0, 160),
    };
  });

  if (new Set(images.map((image) => image.url)).size !== images.length) {
    throw new Error("Remove duplicate product image URLs.");
  }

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
    images,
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

async function validateProductRelations(data, requireActive = false) {
  const [category, brand] = await Promise.all([
    Category.findById(data.category).select("_id isActive").lean(),
    data.brand
      ? Brand.findById(data.brand).select("_id isActive").lean()
      : null,
  ]);

  if (!category) throw new Error("The selected category no longer exists.");
  if (requireActive && !category.isActive)
    throw new Error(
      "Activate the selected category before publishing this product.",
    );
  if (data.brand && !brand)
    throw new Error("The selected brand no longer exists.");
  if (requireActive && data.brand && !brand.isActive)
    throw new Error(
      "Activate the selected brand before publishing this product.",
    );

  if (requireActive) {
    if (data.images.length === 0)
      throw new Error("Add at least one product image before publishing.");
    if (data.description.length < 20)
      throw new Error(
        "Add a product description of at least 20 characters before publishing.",
      );
    if (data.price <= 0)
      throw new Error("A published product must have a valid selling price.");
  }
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
  if (duplicateSku)
    throw new Error("That SKU is already assigned to another product.");
}

async function attachBrandDetails(products) {
  const items = Array.isArray(products) ? products : [products];
  const brandIds = [
    ...new Set(
      items
        .map((product) => String(product.brand || ""))
        .filter(validateObjectId),
    ),
  ];
  const brands = brandIds.length
    ? await Brand.find({ _id: { $in: brandIds } })
        .select("name")
        .lean()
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
  const stockQuantity =
    typeof product.stock === "object" && product.stock !== null
      ? Number(product.stock.quantity || 0)
      : Number(product.stock || 0);
  const reservedStock = Number(product.reservedStock || 0);

  return {
    _id: String(product._id),
    name: product.name,
    slug: product.slug,
    description: product.description || "",
    sku: product.sku || "",
    price: product.price,
    compareAtPrice: product.compareAtPrice ?? null,
    stock: stockQuantity,
    reservedStock,
    availableStock: Math.max(0, stockQuantity - reservedStock),
    lowStockThreshold: Number(
      product.lowStockThreshold ??
        (typeof product.stock === "object" && product.stock !== null
          ? product.stock.lowStockThreshold
          : 5),
    ),
    category: product.category
      ? String(product.category._id || product.category)
      : "",
    categoryName: product.category?.name || "",
    brand: product.brand ? String(product.brand._id || product.brand) : "",
    brandName: product.brand?.name || "",
    images: (product.images || []).map((image) => ({
      url: image.url,
      alt: image.alt || product.name,
    })),
    status: product.status,
    isDeleted: Boolean(product.deletedAt),
    deletedAt: product.deletedAt?.toISOString?.() || null,
    publishedAt: product.publishedAt?.toISOString?.() || null,
    archivedAt: product.archivedAt?.toISOString?.() || null,
    statusChangedAt: product.statusChangedAt?.toISOString?.() || null,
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
  await requireAdmin();
  await connectDB();
  const { page, limit, skip } = getPagination({
    page: options.page,
    limit: options.limit || 10,
    maxLimit: 50,
  });
  const query = String(options.query || "")
    .trim()
    .slice(0, 80);
  const status =
    options.status === "trash"
      ? "trash"
      : productStatuses.includes(options.status)
        ? options.status
        : "all";
  const filter =
    status === "trash" ? { deletedAt: { $ne: null } } : { deletedAt: null };

  if (status !== "all" && status !== "trash") filter.status = status;
  if (query) {
    const escaped = query.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&");
    filter.$or = [
      { name: { $regex: escaped, $options: "i" } },
      { sku: { $regex: escaped, $options: "i" } },
    ];
  }

  const activeFilter = { status: "active", deletedAt: null };
  const [
    products,
    total,
    totalProducts,
    activeProducts,
    draftProducts,
    archivedProducts,
    trashProducts,
    lowStockProducts,
    outOfStockProducts,
  ] = await Promise.all([
    Product.find(filter)
      .select(
        "name slug sku price compareAtPrice stock reservedStock lowStockThreshold category brand images status deletedAt publishedAt archivedAt statusChangedAt isFeatured isBestSeller isNewArrival createdAt updatedAt",
      )
      .populate("category", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
    Product.countDocuments({ deletedAt: null }),
    Product.countDocuments(activeFilter),
    Product.countDocuments({ status: "draft", deletedAt: null }),
    Product.countDocuments({ status: "archived", deletedAt: null }),
    Product.countDocuments({ deletedAt: { $ne: null } }),
    Product.countDocuments({
      ...activeFilter,
      $expr: {
        $let: {
          vars: {
            available: {
              $subtract: [
                {
                  $convert: {
                    input: { $ifNull: ["$stock.quantity", "$stock"] },
                    to: "int",
                    onError: 0,
                    onNull: 0,
                  },
                },
                { $ifNull: ["$reservedStock", 0] },
              ],
            },
          },
          in: {
            $and: [
              { $gt: ["$$available", 0] },
              { $lte: ["$$available", { $ifNull: ["$lowStockThreshold", 5] }] },
            ],
          },
        },
      },
    }),
    Product.countDocuments({
      ...activeFilter,
      $expr: {
        $lte: [
          {
            $subtract: [
              {
                $convert: {
                  input: { $ifNull: ["$stock.quantity", "$stock"] },
                  to: "int",
                  onError: 0,
                  onNull: 0,
                },
              },
              { $ifNull: ["$reservedStock", 0] },
            ],
          },
          0,
        ],
      },
    }),
    Product.countDocuments({
      ...activeFilter,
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
      archived: archivedProducts,
      trash: trashProducts,
      lowStock: lowStockProducts,
      outOfStock: outOfStockProducts,
    },
    filters: { query, status },
  };
}

export async function getAdminProductById(productId) {
  await requireAdmin();
  await connectDB();
  if (!validateObjectId(productId)) return null;
  const product = await Product.findOne({ _id: productId, deletedAt: null })
    .populate("category", "name")
    .lean();
  if (!product) return null;
  const [productWithBrand] = await attachBrandDetails([product]);
  return serializeProduct(productWithBrand);
}

export async function getAdminProductFormOptions() {
  await requireAdmin();
  await connectDB();
  const [categories, brands] = await Promise.all([
    Category.find({ deletedAt: null }).select("name isActive").sort({ name: 1 }).lean(),
    Brand.find({ deletedAt: null }).select("name isActive").sort({ name: 1 }).lean(),
  ]);
  return {
    categories: categories.map((item) => ({
      _id: String(item._id),
      name: item.name,
      isActive: item.isActive,
    })),
    brands: brands.map((item) => ({
      _id: String(item._id),
      name: item.name,
      isActive: item.isActive,
    })),
  };
}

export async function createProduct(input, actorId = null) {
  await connectDB();
  const data = normalizeProductInput(input);
  await validateProductRelations(data, data.status === "active");
  await ensureUniqueProductFields(data);
  const now = new Date();
  const session = await mongoose.startSession();
  let createdProduct = null;

  try {
    // Stock update o transaction history ekshathe commit hoy, tai data consistent thake.
    await session.withTransaction(async () => {
      const [product] = await Product.create(
        [
          {
            ...data,
            statusChangedAt: now,
            publishedAt: data.status === "active" ? now : null,
            archivedAt: data.status === "archived" ? now : null,
            createdBy: actorId || null,
            updatedBy: actorId || null,
            publishedBy: data.status === "active" ? actorId || null : null,
            archivedBy: data.status === "archived" ? actorId || null : null,
          },
        ],
        { session },
      );

      if (data.stock > 0) {
        await InventoryTransaction.create(
          [
            {
              product: product._id,
              type: "restock",
              quantity: data.stock,
              stockBefore: 0,
              stockAfter: data.stock,
              reservedBefore: 0,
              reservedAfter: 0,
              referenceType: "manual",
              note: "Opening stock recorded when the product was created.",
              actor: actorId || null,
            },
          ],
          { session },
        );
      }

      createdProduct = product;
    });
    return createdProduct;
  } finally {
    await session.endSession();
  }
}

export async function updateProduct(productId, input, actorId = null) {
  await connectDB();
  if (!validateObjectId(productId)) throw new Error("Invalid product.");
  const existing = await Product.findOne({
    _id: productId,
    deletedAt: null,
  }).lean();
  if (!existing) throw new Error("Product not found.");

  const data = normalizeProductInput(input);
  const reservedStock = Number(existing.reservedStock || 0);
  const currentStock =
    typeof existing.stock === "object" && existing.stock !== null
      ? Number(existing.stock.quantity || 0)
      : Number(existing.stock || 0);
  if (data.stock !== currentStock)
    throw new Error(
      "Use the Inventory page to adjust stock so every movement is recorded.",
    );
  if (data.stock < reservedStock)
    throw new Error(
      "On-hand stock cannot be lower than the quantity reserved for open orders.",
    );
  if (existing.status === "archived" && data.status === "active") {
    throw new Error(
      "Restore this product as a draft first, then review and publish it.",
    );
  }
  await validateProductRelations(data, data.status === "active");
  await ensureUniqueProductFields(data, productId);

  const now = new Date();
  const statusChanged = existing.status !== data.status;
  const update = {
    ...data,
    updatedBy: actorId || null,
  };
  delete update.sku;

  if (statusChanged) update.statusChangedAt = now;
  if (data.status === "active" && existing.status !== "active") {
    update.publishedAt = now;
    update.publishedBy = actorId || null;
  }
  if (data.status === "archived" && existing.status !== "archived") {
    update.archivedAt = now;
    update.archivedBy = actorId || null;
  } else if (data.status !== "archived") {
    update.archivedAt = null;
    update.archivedBy = null;
  }

  const updateOperation = { $set: update };
  if (data.sku) updateOperation.$set.sku = data.sku;
  else updateOperation.$unset = { sku: 1 };

  const result = await Product.updateOne(
    {
      _id: productId,
      status: existing.status,
      deletedAt: null,
      $expr: { $lte: [{ $ifNull: ["$reservedStock", 0] }, data.stock] },
    },
    updateOperation,
    { runValidators: true },
  );
  if (!result.matchedCount)
    throw new Error(
      "This product changed while you were editing it. Refresh and try again.",
    );
}

export async function setProductStatus(productId, nextStatus, actorId = null) {
  await connectDB();
  if (!validateObjectId(productId)) throw new Error("Invalid product.");
  if (!productStatuses.includes(nextStatus))
    throw new Error("Choose a valid product status.");

  const product = await Product.findOne({
    _id: productId,
    deletedAt: null,
  }).lean();
  if (!product) throw new Error("Product not found.");
  if (product.status === nextStatus) return;

  if (product.status === "archived" && nextStatus === "active") {
    throw new Error(
      "Restore this product as a draft first, then review and publish it.",
    );
  }

  if (nextStatus === "active") {
    await validateProductRelations(
      {
        category: String(product.category || ""),
        brand: String(product.brand || ""),
        images: product.images || [],
        description: product.description || "",
        price: Number(product.price),
      },
      true,
    );
  }

  const now = new Date();
  const update = {
    status: nextStatus,
    statusChangedAt: now,
    updatedBy: actorId || null,
    archivedAt: nextStatus === "archived" ? now : null,
    archivedBy: nextStatus === "archived" ? actorId || null : null,
  };
  if (nextStatus === "active") {
    update.publishedAt = now;
    update.publishedBy = actorId || null;
  }

  const result = await Product.updateOne(
    { _id: productId, status: product.status, deletedAt: null },
    { $set: update },
  );
  if (!result.matchedCount)
    throw new Error(
      "This product changed before the status update. Refresh and try again.",
    );
}

export async function moveProductToTrash(productId, actorId = null) {
  await connectDB();
  if (!validateObjectId(productId)) throw new Error("Invalid product.");
  const product = await Product.findOne({ _id: productId, deletedAt: null })
    .select("_id status reservedStock")
    .lean();
  if (!product) throw new Error("Product not found.");
  if (Number(product.reservedStock || 0) > 0)
    throw new Error(
      "This product has stock reserved for open orders. Cancel or ship those orders before moving it to trash.",
    );

  const result = await Product.updateOne(
    {
      _id: productId,
      status: product.status,
      deletedAt: null,
      $expr: { $eq: [{ $ifNull: ["$reservedStock", 0] }, 0] },
    },
    {
      $set: {
        deletedAt: new Date(),
        deletedFromStatus: product.status,
        deletedBy: actorId || null,
        status: "draft",
        statusChangedAt: new Date(),
        updatedBy: actorId || null,
        archivedAt: null,
        archivedBy: null,
      },
    },
  );
  if (!result.matchedCount)
    throw new Error("This product changed before it could be moved to trash.");
}

export async function restoreProduct(productId, actorId = null) {
  await connectDB();
  if (!validateObjectId(productId)) throw new Error("Invalid product.");
  const result = await Product.updateOne(
    { _id: productId, deletedAt: { $ne: null } },
    {
      $set: {
        status: "draft",
        statusChangedAt: new Date(),
        updatedBy: actorId || null,
      },
      $unset: {
        deletedAt: 1,
        deletedFromStatus: 1,
        deletedBy: 1,
      },
    },
  );
  if (!result.matchedCount) throw new Error("Trashed product not found.");
}

export async function permanentlyDeleteProduct(productId) {
  await connectDB();
  if (!validateObjectId(productId)) throw new Error("Invalid product.");
  const product = await Product.findOne({
    _id: productId,
    deletedAt: { $ne: null },
  })
    .select("_id")
    .lean();
  if (!product)
    throw new Error(
      "Move this product to trash before permanently deleting it.",
    );

  const [orderCount, reviewCount, movementCount] = await Promise.all([
    Order.countDocuments({ "items.product": productId }),
    Review.countDocuments({ product: productId }),
    InventoryTransaction.countDocuments({ product: productId }),
  ]);
  if (orderCount || reviewCount || movementCount) {
    throw new Error(
      "This product has order, review or inventory history. It cannot be permanently deleted; keep it in trash or restore it.",
    );
  }

  await Product.deleteOne({ _id: productId, deletedAt: { $ne: null } });
}
