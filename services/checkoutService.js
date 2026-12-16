import "server-only";

import { randomBytes } from "node:crypto";
import mongoose from "mongoose";

import { connectDB } from "../lib/mongodb.js";
import Cart from "../models/Cart.js";
import Coupon from "../models/Coupon.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

function getDeliveryCharge(city) {
  const isDhaka = city.toLowerCase().includes("dhaka");
  const configuredCharge = Number(
    isDhaka
      ? process.env.DELIVERY_CHARGE_DHAKA || 70
      : process.env.DELIVERY_CHARGE_OUTSIDE_DHAKA || 100
  );

  if (Number.isFinite(configuredCharge) && configuredCharge >= 0) {
    return configuredCharge;
  }

  return isDhaka ? 70 : 100;
}

async function reserveCoupon(code, subtotal, session) {
  if (!code) return 0;

  const now = new Date();
  const coupon = await Coupon.findOneAndUpdate(
    {
      code,
      isActive: true,
      startsAt: { $lte: now },
      $and: [
        {
          $or: [
            { expiresAt: null },
            { expiresAt: { $gte: now } },
          ],
        },
        {
          $or: [
            { usageLimit: null },
            { usageLimit: { $exists: false } },
            { $expr: { $lt: ["$usedCount", "$usageLimit"] } },
          ],
        },
      ],
    },
    { $inc: { usedCount: 1 } },
    { new: true, session }
  );

  if (!coupon || subtotal < coupon.minOrder) {
    throw new Error(
      "This coupon is invalid, expired, or does not meet the minimum order amount."
    );
  }

  let discount =
    coupon.type === "percentage"
      ? (subtotal * coupon.value) / 100
      : coupon.value;

  if (coupon.maxDiscount != null) {
    discount = Math.min(discount, coupon.maxDiscount);
  }

  return Math.min(subtotal, Math.round(discount * 100) / 100);
}

export async function createOrderFromCart({
  userId,
  address,
  couponCode = "",
}) {
  if (!mongoose.isValidObjectId(userId)) {
    throw new Error("Invalid customer.");
  }

  const requiredAddressFields = ["fullName", "phone", "address", "area", "city"];
  if (
    !address ||
    requiredAddressFields.some(
      (field) => typeof address[field] !== "string" || !address[field].trim()
    )
  ) {
    throw new Error("Delivery address is incomplete.");
  }

  couponCode = String(couponCode || "").trim().toUpperCase();

  await connectDB();

  const session = await mongoose.startSession();
  let createdOrderId = null;

  try {
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ user: userId })
        .populate("items.product")
        .session(session);

      if (!cart?.items.length) {
        throw new Error("Your cart is empty.");
      }

      const items = [];
      let subtotal = 0;

      for (const entry of cart.items) {
        const product = entry.product;

        if (!product || product.status !== "active") {
          throw new Error("A product in your cart is unavailable.");
        }

        if (
          !Number.isInteger(entry.quantity) ||
          entry.quantity < 1 ||
          entry.quantity > 99
        ) {
          throw new Error("Your cart contains an invalid quantity.");
        }

        const stockUpdated = await Product.findOneAndUpdate(
          {
            _id: product._id,
            status: "active",
            "stock.quantity": { $gte: entry.quantity },
          },
          { $inc: { "stock.quantity": -entry.quantity } },
          { new: true, session }
        ).select("_id");

        if (!stockUpdated) {
          throw new Error(product.name + " does not have enough stock.");
        }

        const unitPrice = product.price;
        const lineTotal = unitPrice * entry.quantity;

        subtotal += lineTotal;
        items.push({
          product: product._id,
          name: product.name,
          slug: product.slug,
          image: product.images?.[0]?.url || "",
          sku: product.sku,
          quantity: entry.quantity,
          unitPrice,
          lineTotal,
        });
      }

      const deliveryCharge = getDeliveryCharge(address.city);
      const discount = await reserveCoupon(
        couponCode,
        subtotal,
        session
      );

      const orderNumber =
        "HC-" +
        Date.now().toString(36).toUpperCase() +
        "-" +
        randomBytes(4).toString("hex").toUpperCase();

      const [order] = await Order.create(
        [
          {
            orderNumber,
            user: userId,
            items,
            shippingAddress: address,
            subtotal,
            deliveryCharge,
            discount,
            couponCode,
            total: Math.max(0, subtotal - discount) + deliveryCharge,
            paymentMethod: "cod",
            statusHistory: [
              { status: "pending", note: "Order placed" },
            ],
          },
        ],
        { session }
      );

      const cartRemoval = await Cart.deleteOne(
        { _id: cart._id },
        { session }
      );

      if (cartRemoval.deletedCount !== 1) {
        throw new Error("Your cart changed during checkout. Please try again.");
      }

      createdOrderId = String(order._id);
    });
  } finally {
    await session.endSession();
  }

  if (!createdOrderId) {
    throw new Error("Unable to place your order. Please try again.");
  }

  return createdOrderId;
}
