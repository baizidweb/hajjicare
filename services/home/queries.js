import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Review from "@/models/Review";

function withAvailableStock(product) {
  const storedStock = product.stock;
  const onHand =
    typeof storedStock === "object" && storedStock !== null
      ? Number(storedStock.quantity || 0)
      : Number(storedStock || 0);
  const reserved = Number(product.reservedStock || 0);
  const { reservedStock, ...publicProduct } = product;

  return {
    ...publicProduct,
    stock: Math.max(0, onHand - reserved),
  };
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
