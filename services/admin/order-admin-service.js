import "server-only";

import connectDB from "@/lib/db";
import Order from "@/models/Order";
import { requireAdmin } from "@/lib/auth/require-admin";

export async function getAdminOrders(limit = 100) {
  await requireAdmin();
  await connectDB();
  const safeLimit = Math.min(Math.max(Number(limit) || 100, 1), 200);
  const orders = await Order.find({})
    .select("orderNumber customer customerDetails items subtotal deliveryFee total status paymentMethod paymentStatus reservationStatus shippingAddress createdAt")
    .populate("customer", "name email phone")
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .lean();

  return orders.map((order) => ({
    ...order,
    _id: String(order._id),
    customer: {
      name: order.customerDetails?.name || order.customer?.name || "Guest customer",
      phone: order.customerDetails?.phone || order.customer?.phone || "",
      email: order.customerDetails?.email || order.customer?.email || "",
    },
    items: (order.items || []).map((item) => ({ ...item, product: String(item.product) })),
    createdAt: order.createdAt?.toISOString?.() || null,
  }));
}
