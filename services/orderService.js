import "server-only";

import mongoose from "mongoose";

import { connectDB } from "../lib/mongodb.js";
import InventoryLog from "../models/InventoryLog.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

const ORDER_TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export async function getCustomerOrders(userId) {
  await connectDB();
  return Order.find({ user: userId }).sort({ createdAt: -1 }).lean();
}

export async function getCustomerOrder(userId, orderId) {
  await connectDB();

  if (!mongoose.isValidObjectId(orderId)) {
    return null;
  }

  return Order.findOne({ _id: orderId, user: userId }).lean();
}

export async function updateOrderStatus({
  orderId,
  status,
  note = "",
  changedBy,
}) {
  if (!mongoose.isValidObjectId(orderId)) {
    throw new Error("Invalid order update.");
  }

  if (!mongoose.isValidObjectId(changedBy)) {
    throw new Error("Invalid order operator.");
  }

  if (!Object.hasOwn(ORDER_TRANSITIONS, status)) {
    throw new Error("Invalid order status.");
  }

  await connectDB();

  const session = await mongoose.startSession();
  let updatedOrder = null;

  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);

      if (!order) {
        throw new Error("Order not found.");
      }

      if (order.status === status) {
        updatedOrder = order.toObject();
        return;
      }

      if (!ORDER_TRANSITIONS[order.status]?.includes(status)) {
        throw new Error(
          "Cannot change order from " + order.status + " to " + status + "."
        );
      }

      if (status === "cancelled") {
        for (const item of order.items) {
          const product = await Product.findOneAndUpdate(
            { _id: item.product },
            { $inc: { "stock.quantity": item.quantity } },
            { new: true, session }
          ).select("stock.quantity");

          if (!product) {
            throw new Error(
              "A product from this order no longer exists; stock could not be restored."
            );
          }

          const previousQuantity = product.stock.quantity - item.quantity;

          await InventoryLog.create(
            [
              {
                product: item.product,
                changedBy,
                delta: item.quantity,
                previousQuantity,
                newQuantity: product.stock.quantity,
                reason: "Restock from cancelled order " + order.orderNumber,
              },
            ],
            { session }
          );
        }
      }

      order.status = status;

      if (status === "delivered" && order.paymentMethod === "cod") {
        order.paymentStatus = "paid";
      }

      order.statusHistory.push({
        status,
        note: String(note || "").trim().slice(0, 240),
        changedBy,
      });

      await order.save({ session });
      updatedOrder = order.toObject();
    });
  } finally {
    await session.endSession();
  }

  return updatedOrder;
}
