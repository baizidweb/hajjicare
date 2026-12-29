import "server-only";

import mongoose from "mongoose";
import { createHash, randomBytes } from "node:crypto";
import bangladeshLocations from "@/data/bangladesh-locations.json";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Order from "@/models/Order";
import InventoryTransaction from "@/models/InventoryTransaction";
import { isValidOrderStatus } from "@/validation/order";

const PHONE_PATTERN = /^(?:\+?88)?01[3-9]\d{8}$/;

function normalizeAddress(value) {
  const address = {
    name: String(value?.name || "").trim(),
    phone: String(value?.phone || "").trim(),
    email: String(value?.email || "")
      .trim()
      .toLowerCase(),
    division: String(value?.division || "").trim(),
    district: String(value?.district || "").trim(),
    area: String(value?.area || "").trim(),
    address: String(value?.address || "").trim(),
  };
  if (address.name.length < 2 || address.name.length > 80)
    throw new Error("Enter a valid recipient name.");
  if (!PHONE_PATTERN.test(address.phone))
    throw new Error("Enter a valid Bangladesh mobile number.");
  if (address.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email))
    throw new Error("Enter a valid email address.");
  const division = bangladeshLocations.divisions.find((item) => item.name === address.division);
  const district = division?.districts.find((item) => item.name === address.district);
  const validArea = district?.upazilas.some((item) => item.name === address.area);
  if (!division || !district || !validArea)
    throw new Error("Select a valid division, district and area from the delivery address list.");
  if (address.address.length < 5)
    throw new Error("Complete your street address before placing the order.");
  if (address.address.length > 500)
    throw new Error("Street address is too long.");
  return address;
}

function parseCartItems(input) {
  if (!Array.isArray(input) || input.length < 1 || input.length > 30)
    throw new Error(
      "Your cart is empty or contains too many different products.",
    );
  const quantities = new Map();
  for (const item of input) {
    const productId = String(item?.productId || "");
    const quantity = Number(item?.quantity);
    const expectedPrice = Number(item?.expectedPrice);
    if (!mongoose.isValidObjectId(productId))
      throw new Error("Your cart contains an invalid product.");
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99)
      throw new Error("Product quantity must be between 1 and 99.");
    if (!Number.isFinite(expectedPrice) || expectedPrice < 0)
      throw new Error("Refresh your cart to verify current product prices.");
    const current = quantities.get(productId);
    if (current && current.expectedPrice !== expectedPrice)
      throw new Error(
        "Your cart contains conflicting product prices. Refresh and try again.",
      );
    quantities.set(productId, {
      quantity: (current?.quantity || 0) + quantity,
      expectedPrice,
    });
  }
  if ([...quantities.values()].some((item) => item.quantity > 99))
    throw new Error("A product quantity cannot exceed 99.");
  return [...quantities.entries()].map(([productId, item]) => ({
    productId,
    ...item,
  }));
}

function stockExpression() {
  return {
    $convert: {
      input: { $ifNull: ["$stock.quantity", "$stock"] },
      to: "int",
      onError: 0,
      onNull: 0,
    },
  };
}

function createOrderNumber() {
  return (
    "HC-" +
    Date.now().toString(36).toUpperCase() +
    "-" +
    randomBytes(3).toString("hex").toUpperCase()
  );
}

export async function createCheckoutOrder({
  customerId = null,
  cartItems,
  shippingAddress,
  billingAddress = null,
  notes = "",
  checkoutToken,
}) {
  await connectDB();
  if (!mongoose.isValidObjectId(customerId)) {
    throw new Error("Please sign in to place your order.");
  }
  const token = String(checkoutToken || "").trim();
  if (!/^[a-f0-9-]{30,80}$/i.test(token))
    throw new Error("Refresh checkout and try again.");
  const items = parseCartItems(cartItems);
  const shipping = normalizeAddress(shippingAddress);
  const billing = billingAddress ? normalizeAddress(billingAddress) : shipping;
  const safeNotes = String(notes || "").trim();
  if (safeNotes.length > 500)
    throw new Error("Order note cannot exceed 500 characters.");

  // Bind an idempotency key to the customer and complete checkout payload.
  const checkoutFingerprint = createHash("sha256")
    .update(JSON.stringify({ customerId: String(customerId), items, shipping, billing, notes: safeNotes }))
    .digest("hex");

  const session = await mongoose.startSession();
  let createdOrder = null;
  try {
    await session.withTransaction(async () => {
      const existing = await Order.findOne({ checkoutToken: token })
        .session(session)
        .lean();
      if (existing) {
        if (
          String(existing.customer) !== String(customerId) ||
          existing.checkoutFingerprint !== checkoutFingerprint
        ) {
          throw new Error("This checkout request has already been used. Refresh checkout and try again.");
        }
        createdOrder = existing;
        return;
      }

      const ids = items.map(
        (item) => new mongoose.Types.ObjectId(item.productId),
      );
      const products = await Product.find({
        _id: { $in: ids },
        status: "active",
        deletedAt: null,
      })
        .session(session)
        .lean();
      const productMap = new Map(
        products.map((product) => [String(product._id), product]),
      );
      if (productMap.size !== items.length)
        throw new Error(
          "One or more products are no longer available. Refresh your cart.",
        );

      const orderId = new mongoose.Types.ObjectId();
      const orderItems = [];
      const movements = [];
      let subtotal = 0;

      for (const item of [...items].sort((a, b) =>
        a.productId.localeCompare(b.productId),
      )) {
        const product = productMap.get(item.productId);
        const onHand = Number(
          typeof product.stock === "object" && product.stock !== null
            ? product.stock.quantity || 0
            : product.stock || 0,
        );
        const reserved = Number(product.reservedStock || 0);
        const available = Math.max(0, onHand - reserved);
        const quantity = item.quantity;

        const unitPrice = Number(product.price);
        if (!Number.isFinite(unitPrice) || unitPrice !== item.expectedPrice) {
          throw new Error(
            product.name +
              " price has changed. Refresh your cart to review the updated price.",
          );
        }

        // Check price and available stock in the same atomic update to prevent
        // a concurrent price change from reserving stock at a stale cart price.
        const result = await Product.updateOne(
          {
            _id: product._id,
            status: "active",
            deletedAt: null,
            price: item.expectedPrice,
            $expr: {
              $gte: [
                {
                  $subtract: [
                    stockExpression(),
                    { $ifNull: ["$reservedStock", 0] },
                  ],
                },
                quantity,
              ],
            },
          },
          [
            {
              $set: {
                reservedStock: {
                  $add: [{ $ifNull: ["$reservedStock", 0] }, quantity],
                },
              },
            },
          ],
          { session, updatePipeline: true },
        );
        if (!result.modifiedCount) {
          const latestProduct = await Product.findById(product._id)
            .select("price")
            .session(session)
            .lean();

          if (!latestProduct || Number(latestProduct.price) !== item.expectedPrice) {
            throw new Error(
              product.name +
                " price has changed. Refresh your cart to review the updated price.",
            );
          }

          throw new Error(
            product.name +
              " does not have enough available stock. Available: " +
              available +
              ".",
          );
        }

        subtotal += unitPrice * quantity;
        if (!Number.isFinite(subtotal) || subtotal > Number.MAX_SAFE_INTEGER) {
          throw new Error("Your order total is too large. Please contact support.");
        }
        orderItems.push({
          product: product._id,
          name: product.name,
          sku: product.sku || "",
          image: product.images?.[0]?.url || "",
          quantity,
          unitPrice,
        });
        movements.push({
          product: product._id,
          type: "reserve",
          quantity,
          stockBefore: onHand,
          stockAfter: onHand,
          reservedBefore: reserved,
          reservedAfter: reserved + quantity,
          referenceType: "order",
          referenceId: orderId,
          orderNumber: "",
          note: "Stock reserved for checkout.",
          actor: customerId || null,
        });
      }

      const orderNumber = createOrderNumber();
      movements.forEach((movement) => {
        movement.orderNumber = orderNumber;
      });
      const [order] = await Order.create(
        [
          {
            _id: orderId,
            orderNumber,
            checkoutToken: token,
            checkoutFingerprint,
            customer: customerId,
            customerDetails: {
              name: shipping.name,
              phone: shipping.phone,
              email: shipping.email,
            },
            items: orderItems,
            subtotal,
            deliveryFee: 0,
            discount: 0,
            total: subtotal,
            status: "pending",
            statusHistory: [{ status: "pending", note: "Order placed by customer.", actor: customerId }],
            paymentMethod: "cod",
            paymentStatus: "unpaid",
            reservationStatus: "reserved",
            shippingAddress: shipping,
            billingAddress: billing,
            notes: safeNotes,
          },
        ],
        { session },
      );
      await InventoryTransaction.insertMany(movements, { session });
      createdOrder = order.toObject();
    });

    return {
      orderNumber: createdOrder.orderNumber,
      orderId: String(createdOrder._id),
    };
  } catch (error) {
    if (error?.code === 11000) {
      const existing = await Order.findOne({ checkoutToken: token }).lean();
      if (existing) {
        if (
          String(existing.customer) !== String(customerId) ||
          existing.checkoutFingerprint !== checkoutFingerprint
        ) {
          throw new Error("This checkout request has already been used. Refresh checkout and try again.");
        }
        return {
          orderNumber: existing.orderNumber,
          orderId: String(existing._id),
        };
      }
    }
    if (
      /Transaction numbers are only allowed|replica set|mongos|does not support transactions/i.test(
        error.message || "",
      )
    ) {
      throw new Error(
        "Order placement requires MongoDB Atlas or a replica-set deployment with transaction support.",
      );
    }
    throw error;
  } finally {
    await session.endSession();
  }
}

export async function cancelOrder(orderId, actorId) {
  await connectDB();
  if (!mongoose.isValidObjectId(orderId)) throw new Error("Invalid order.");
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);
      if (!order) throw new Error("Order not found.");
      if (
        ["shipped", "delivered", "cancelled", "refunded"].includes(order.status)
      )
        throw new Error(
          "This order can no longer be cancelled from this stage.",
        );

      if (order.reservationStatus === "reserved") {
        for (const item of order.items) {
          const product = await Product.findById(item.product)
            .session(session)
            .lean();
          if (!product)
            throw new Error(
              "A product from this order no longer exists. Contact support.",
            );
          const onHand = Number(
            typeof product.stock === "object" && product.stock !== null
              ? product.stock.quantity || 0
              : product.stock || 0,
          );
          const reserved = Number(product.reservedStock || 0);
          const result = await Product.updateOne(
            { _id: item.product, reservedStock: { $gte: item.quantity } },
            { $inc: { reservedStock: -item.quantity } },
            { session },
          );
          if (!result.modifiedCount)
            throw new Error(
              "Stock reservation is inconsistent. Cancellation was not completed.",
            );
          await InventoryTransaction.create(
            [
              {
                product: item.product,
                type: "release",
                quantity: item.quantity,
                stockBefore: onHand,
                stockAfter: onHand,
                reservedBefore: reserved,
                reservedAfter: reserved - item.quantity,
                referenceType: "order",
                referenceId: order._id,
                orderNumber: order.orderNumber,
                note: "Reservation released after order cancellation.",
                actor: actorId || null,
              },
            ],
            { session },
          );
        }
        order.reservationStatus = "released";
      }
      order.status = "cancelled";
      order.statusHistory.push({ status: "cancelled", note: "Order cancelled and reserved stock released.", actor: actorId || null });
      order.cancelledAt = new Date();
      order.cancelledBy = actorId || null;
      await order.save({ session });
    });
    return true;
  } finally {
    await session.endSession();
  }
}

export async function adjustProductStock(
  productId,
  quantityDelta,
  note,
  actorId,
) {
  await connectDB();
  if (!mongoose.isValidObjectId(productId))
    throw new Error("Choose a valid product.");
  const delta = Number(quantityDelta);
  if (!Number.isInteger(delta) || delta === 0 || Math.abs(delta) > 1000000)
    throw new Error("Enter a valid stock adjustment.");
  const reason = String(note || "").trim();
  if (reason.length < 3 || reason.length > 300)
    throw new Error("Enter an adjustment reason (3–300 characters).");

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const product = await Product.findOne({ _id: productId, deletedAt: null })
        .session(session)
        .lean();
      if (!product) throw new Error("Product not found.");
      const onHand = Number(
        typeof product.stock === "object" && product.stock !== null
          ? product.stock.quantity || 0
          : product.stock || 0,
      );
      const reserved = Number(product.reservedStock || 0);
      const nextStock = onHand + delta;
      if (nextStock < reserved || nextStock < 0)
        throw new Error(
          "Stock cannot be reduced below the quantity reserved for open orders.",
        );

      const result = await Product.updateOne(
        {
          _id: productId,
          deletedAt: null,
          $expr: {
            $gte: [
              { $add: [stockExpression(), delta] },
              { $ifNull: ["$reservedStock", 0] },
            ],
          },
        },
        [{ $set: { stock: { $add: [stockExpression(), delta] } } }],
        { session, updatePipeline: true },
      );
      if (!result.modifiedCount)
        throw new Error(
          "Stock changed while you were adjusting it. Refresh and try again.",
        );

      await InventoryTransaction.create(
        [
          {
            product: productId,
            type: delta > 0 ? "restock" : "adjustment",
            quantity: Math.abs(delta),
            stockBefore: onHand,
            stockAfter: nextStock,
            reservedBefore: reserved,
            reservedAfter: reserved,
            referenceType: "manual",
            note: reason,
            actor: actorId || null,
          },
        ],
        { session },
      );
    });
  } finally {
    await session.endSession();
  }
}

export async function setOrderStatus(orderId, nextStatus, actorId) {
  await connectDB();
  if (!mongoose.isValidObjectId(orderId)) throw new Error("Invalid order.");
  if (!isValidOrderStatus(nextStatus)) throw new Error("Choose a valid order status.");

  const transitions = {
    pending: ["confirmed"],
    confirmed: ["processing"],
    processing: ["shipped"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: [],
    refunded: [],
  };

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);
      if (!order) throw new Error("Order not found.");
      if (order.status === nextStatus) return;
      if (!transitions[order.status]?.includes(nextStatus)) {
        throw new Error("This order status transition is not allowed.");
      }

      if (nextStatus === "shipped") {
        if (order.reservationStatus !== "reserved") {
          throw new Error(
            "This order has no active stock reservation. Reconcile inventory before shipping.",
          );
        }

        for (const item of order.items) {
          const product = await Product.findById(item.product)
            .session(session)
            .lean();
          if (!product)
            throw new Error(
              "A product from this order no longer exists. Contact support.",
            );

          const onHand = Number(
            typeof product.stock === "object" && product.stock !== null
              ? product.stock.quantity || 0
              : product.stock || 0,
          );
          const reserved = Number(product.reservedStock || 0);
          const result = await Product.updateOne(
            {
              _id: item.product,
              $expr: {
                $and: [
                  { $gte: [stockExpression(), item.quantity] },
                  { $gte: [{ $ifNull: ["$reservedStock", 0] }, item.quantity] },
                ],
              },
            },
            [
              {
                $set: {
                  stock: { $subtract: [stockExpression(), item.quantity] },
                  reservedStock: {
                    $subtract: [
                      { $ifNull: ["$reservedStock", 0] },
                      item.quantity,
                    ],
                  },
                },
              },
            ],
            { session, updatePipeline: true },
          );
          if (!result.modifiedCount)
            throw new Error(
              "Stock changed before shipment. Shipping was not completed.",
            );

          await InventoryTransaction.create(
            [
              {
                product: item.product,
                type: "deduct",
                quantity: item.quantity,
                stockBefore: onHand,
                stockAfter: onHand - item.quantity,
                reservedBefore: reserved,
                reservedAfter: reserved - item.quantity,
                referenceType: "order",
                referenceId: order._id,
                orderNumber: order.orderNumber,
                note: "Reserved stock deducted when order was shipped.",
                actor: actorId || null,
              },
            ],
            { session },
          );
        }

        order.reservationStatus = "consumed";
      }

      order.status = nextStatus;
      order.statusHistory.push({ status: nextStatus, note: "Order status updated by staff.", actor: actorId || null });
      await order.save({ session });
    });
  } finally {
    await session.endSession();
  }
}
