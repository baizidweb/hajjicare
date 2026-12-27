import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Brand from "@/models/Brand";
import Review from "@/models/Review";
import { getPagination } from "@/utils/pagination";

function withAvailableStock(product) {
  const storedStock = product.stock;
  const onHand = typeof storedStock === "object" && storedStock !== null ? Number(storedStock.quantity || 0) : Number(storedStock || 0);
  const reserved = Number(product.reservedStock || 0);
  const { reservedStock, ...publicProduct } = product;
  return { ...publicProduct, stock: Math.max(0, onHand - reserved) };
}

export async function getActiveProducts(options = {}) {
  await connectDB();
  const { page, limit, skip } = getPagination(options);
  const filter = { status: "active", deletedAt: null };

  const [items, total] = await Promise.all([
    Product.find(filter).select("-__v").sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    items: items.map(withAvailableStock),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getFeaturedProducts(limit = 8) {
  await connectDB();
  const safeLimit = Math.min(Math.max(Number(limit) || 8, 1), 24);
  return Product.find({ status: "active", deletedAt: null, isFeatured: true })
    .select("name slug price compareAtPrice images stock reservedStock")
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .lean()
    .then((items) => items.map(withAvailableStock));
}

export async function getProductBySlug(slug) {
  await connectDB();

  const product = await Product.findOne({ slug, status: "active", deletedAt: null })
    .populate("category", "name slug")
    .lean();

  if (!product) return null;

  const storedStock = product.stock;
  const onHandStock = typeof storedStock === "object" && storedStock !== null
    ? Number(storedStock.quantity || 0)
    : Number(storedStock || 0);
  const reservedStock = Number(product.reservedStock || 0);
  product.stock = Math.max(0, onHandStock - reservedStock);
  delete product.reservedStock;
  product.lowStockThreshold = Number(
    product.lowStockThreshold ?? (typeof storedStock === "object" && storedStock !== null ? storedStock.lowStockThreshold : 5),
  );

  if (!product.brand) return product;

  // Older product records may contain a brand name instead of a Brand ObjectId.
  if (typeof product.brand === "string") {
    product.brand = await Brand.findOne({
      $or: [
        { name: product.brand },
        { slug: product.brand.toLowerCase().replace(/\s+/g, "-") },
      ],
      isActive: true,
    })
      .select("name slug")
      .lean();

    return product;
  }

  product.brand = await Brand.findOne({
    _id: product.brand,
    isActive: true,
  })
    .select("name slug")
    .lean();

  return product;
}

export async function getRelatedProducts(productId, categoryId, limit = 4) {
  if (!categoryId) return [];

  await connectDB();

  const safeLimit = Math.min(Math.max(Number(limit) || 4, 1), 8);

  return Product.find({
    _id: { $ne: productId },
    category: categoryId,
    status: "active",
    deletedAt: null,
  })
    .select("name slug price compareAtPrice images stock reservedStock")
    .sort({ isFeatured: -1, createdAt: -1 })
    .limit(safeLimit)
    .lean()
    .then((items) => items.map(withAvailableStock));
}

export async function getProductSearchSuggestions(query, limit = 6) {
  const searchTerm = String(query || "").trim().slice(0, 80);
  if (searchTerm.length < 2) return [];

  await connectDB();

  const escapedQuery = searchTerm.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&");
  const safeLimit = Math.min(Math.max(Number(limit) || 6, 1), 10);

  return Product.find({
    status: "active",
    deletedAt: null,
    name: { $regex: escapedQuery, $options: "i" },
  })
    .select("name slug")
    .sort({ isFeatured: -1, createdAt: -1 })
    .limit(safeLimit)
    .lean()
    .then((items) => items.map((item) => ({
      _id: item._id.toString(),
      name: item.name,
      slug: item.slug,
    })));
}


export async function getProductReviewSummary(productId) {
  await connectDB();

  const ratings = await Review.aggregate([
    {
      $match: {
        product: productId,
        status: "approved",
      },
    },
    {
      $group: {
        _id: "$rating",
        count: { $sum: 1 },
        totalRating: { $sum: "$rating" },
        recommendedCount: {
          $sum: { $cond: [{ $eq: ["$recommend", true] }, 1, 0] },
        },
        recommendationTotal: {
          $sum: {
            $cond: [{ $in: ["$recommend", [true, false]] }, 1, 0],
          },
        },
      },
    },
  ]);

  const ratingCounts = [5, 4, 3, 2, 1].map((rating) => {
    const match = ratings.find((item) => item._id === rating);

    return {
      rating,
      count: match?.count || 0,
    };
  });

  const reviewCount = ratingCounts.reduce(
    (total, item) => total + item.count,
    0
  );

  const totalRating = ratings.reduce(
    (total, item) => total + item.totalRating,
    0
  );
  const recommendedCount = ratings.reduce(
    (total, item) => total + item.recommendedCount,
    0
  );
  const recommendationTotal = ratings.reduce(
    (total, item) => total + item.recommendationTotal,
    0
  );

  return {
    reviewCount,
    averageRating: reviewCount
      ? Number((totalRating / reviewCount).toFixed(1))
      : 0,
    ratingCounts,
    recommendedCount,
    recommendationTotal,
    recommendationPercentage: recommendationTotal
      ? Number(((recommendedCount / recommendationTotal) * 100).toFixed(2))
      : 0,
  };
}


export async function getApprovedProductReviews(productId, limit = 10) {
  await connectDB();

  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 30);
  const reviews = await Review.find({
    product: productId,
    status: "approved",
  })
    .select("rating title comment user createdAt")
    .populate("user", "name")
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .lean();

  return reviews.map((review) => ({
    _id: String(review._id),
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    customerName: review.user?.name || "HajjiCare customer",
    createdAt: review.createdAt?.toISOString?.() || null,
  }));
}


export async function getHomeProductGrid(limit = 10) {
  await connectDB();
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 10), 200);
  const filter = { status: "active", deletedAt: null };
  const [items, total] = await Promise.all([
    Product.find(filter)
      .select("name slug price compareAtPrice images stock reservedStock")
      .sort({ createdAt: -1 })
      .limit(safeLimit)
      .lean(),
    Product.countDocuments(filter),
  ]);
  return { products: items.map(withAvailableStock), total };
}

export async function getLatestTestimonials(limit = 8) {
  await connectDB();
  const safeLimit = Math.min(Math.max(Number(limit) || 8, 1), 16);
  const reviews = await Review.find({
    status: "approved",
    comment: { $exists: true, $ne: "" },
  })
    .select("rating title comment user product createdAt")
    .populate("user", "name")
    .populate("product", "name")
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .lean();
  return reviews.map((review) => ({
    _id: String(review._id),
    rating: review.rating,
    title: review.title || "",
    comment: review.comment,
    customerName: review.user?.name || "HajjiCare customer",
    productName: review.product?.name || "",
  }));
}
