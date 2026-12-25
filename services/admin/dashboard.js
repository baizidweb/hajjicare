import connectDB from "@/lib/db";
import Category from "@/models/Category";
import Product from "@/models/Product";
import Order from "@/models/Order";

export async function getAdminDashboardStats() {
  await connectDB();

  const [
    categoryCount,
    activeCategoryCount,
    productCount,
    activeProductCount,
    orderCount,
  ] = await Promise.all([
    Category.countDocuments(),
    Category.countDocuments({ isActive: true }),
    Product.countDocuments(),
    Product.countDocuments({ status: "active" }),
    Order.countDocuments(),
  ]);

  return {
    categoryCount,
    activeCategoryCount,
    productCount,
    activeProductCount,
    orderCount,
  };
}
