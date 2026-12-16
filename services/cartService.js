import "server-only";

import mongoose from "mongoose";

import { connectDB } from "../lib/mongodb.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

export async function getUserCart(userId) {
  await connectDB();

  return Cart.findOne({ user: userId })
    .populate({
      path: "items.product",
      select: "name slug sku images price stock status",
    })
    .lean();
}

export async function addCartItem({ userId, productId, quantity }) {
  if (
    !mongoose.isValidObjectId(userId) ||
    !mongoose.isValidObjectId(productId) ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 99
  ) {
    throw new Error("Invalid cart item.");
  }

  await connectDB();

  const product = await Product.findOne({
    _id: productId,
    status: "active",
  }).select("stock.quantity");

  if (!product) {
    throw new Error("Product is unavailable or out of stock.");
  }

  const stockQuantity = Number(product.stock?.quantity ?? 0);
  if (!Number.isInteger(stockQuantity) || stockQuantity < 1) {
    throw new Error("Product is unavailable or out of stock.");
  }

  const maxAvailable = Math.min(99, stockQuantity);

  if (quantity > maxAvailable) {
    throw new Error("Requested quantity exceeds available stock.");
  }

  // Create the cart once; a concurrent first add may win the unique user index.
  try {
    await Cart.findOneAndUpdate(
      { user: userId },
      { $setOnInsert: { user: userId, items: [] } },
      { upsert: true, new: true }
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
  }

  const itemFilter = {
    user: userId,
    items: {
      $elemMatch: {
        product: productId,
        quantity: { $lte: maxAvailable - quantity },
      },
    },
  };

  const incrementedCart = await Cart.findOneAndUpdate(
    itemFilter,
    { $inc: { "items.$.quantity": quantity } },
    { new: true }
  );

  if (incrementedCart) return incrementedCart;

  const insertedCart = await Cart.findOneAndUpdate(
    {
      user: userId,
      "items.product": { $ne: productId },
    },
    {
      $push: {
        items: { product: productId, quantity },
      },
    },
    { new: true }
  );

  if (insertedCart) return insertedCart;

  // Another request may have inserted this product after the first lookup.
  const retriedCart = await Cart.findOneAndUpdate(
    itemFilter,
    { $inc: { "items.$.quantity": quantity } },
    { new: true }
  );

  if (retriedCart) return retriedCart;

  throw new Error("Requested quantity exceeds available stock or cart limit.");
}

export async function updateCartItem({
  userId,
  productId,
  quantity,
}) {
  if (
    !mongoose.isValidObjectId(userId) ||
    !mongoose.isValidObjectId(productId) ||
    !Number.isInteger(quantity)
  ) {
    throw new Error("Invalid cart item.");
  }

  await connectDB();

  if (quantity <= 0) {
    await Cart.updateOne(
      { user: userId },
      { $pull: { items: { product: productId } } }
    );

    return;
  }

  if (quantity > 99) {
    throw new Error("Quantity cannot exceed 99.");
  }

  const product = await Product.findOne({
    _id: productId,
    status: "active",
    "stock.quantity": { $gte: quantity },
  }).select("_id");

  if (!product) {
    throw new Error("Requested quantity exceeds available stock.");
  }

  const updatedCart = await Cart.findOneAndUpdate(
    {
      user: userId,
      "items.product": productId,
    },
    { $set: { "items.$.quantity": quantity } },
    { new: true }
  );

  if (!updatedCart) {
    throw new Error("Cart item was not found.");
  }

  return updatedCart;
}
