import "server-only";

import mongoose from "mongoose";

import { connectDB } from "../lib/mongodb.js";
import InventoryLog from "../models/InventoryLog.js";
import Product from "../models/Product.js";

export async function adjustInventory({
  productId,
  delta,
  reason,
  changedBy,
}) {
  if (
    !mongoose.isValidObjectId(productId) ||
    !mongoose.isValidObjectId(changedBy) ||
    !Number.isInteger(delta) ||
    delta === 0 ||
    Math.abs(delta) > 100_000
  ) {
    throw new Error("Enter a valid non-zero stock adjustment.");
  }

  await connectDB();

  const session = await mongoose.startSession();
  let result = null;

  try {
    await session.withTransaction(async () => {
      const filter = { _id: productId };

      if (delta < 0) {
        filter["stock.quantity"] = { $gte: Math.abs(delta) };
      }

      const updatedProduct = await Product.findOneAndUpdate(
        filter,
        { $inc: { "stock.quantity": delta } },
        { new: true, runValidators: true, session }
      ).select("stock.quantity");

      if (!updatedProduct) {
        throw new Error("Product not found or stock cannot become negative.");
      }

      const newQuantity = updatedProduct.stock.quantity;
      const previousQuantity = newQuantity - delta;

      await InventoryLog.create(
        [
          {
            product: productId,
            changedBy,
            delta,
            previousQuantity,
            newQuantity,
            reason: String(reason || "Manual stock adjustment")
              .trim()
              .slice(0, 240),
          },
        ],
        { session }
      );

      result = {
        productId: String(productId),
        previousQuantity,
        newQuantity,
      };
    });
  } finally {
    await session.endSession();
  }

  return result;
}
