import "server-only";

import mongoose from "mongoose";
import connectDB from "@/lib/db";
import User from "@/models/User";
import Order from "@/models/Order";
import Review from "@/models/Review";
import Product from "@/models/Product";
import { cancelOrder } from "@/services/order/operations";

const phonePattern = /^(?:\+?88)?01[3-9]\d{8}$/;
const activeOrderStatuses = ["pending", "confirmed", "processing", "shipped"];

function requireUserId(userId) {
  if (!mongoose.isValidObjectId(userId)) throw new Error("Please sign in to continue.");
  return new mongoose.Types.ObjectId(userId);
}

function normalizePhone(value) {
  return String(value || "").replace(/[\s()-]/g, "");
}

function serializeOrder(order, { includeAddress = false } = {}) {
  return {
    _id: String(order._id),
    orderNumber: order.orderNumber,
    status: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    items: (order.items || []).map((item) => ({
      name: item.name,
      productSlug: item.product && typeof item.product === "object" ? item.product.slug || null : null,
      image: item.image || "",
      sku: item.sku || "",
      quantity: Number(item.quantity) || 0,
      unitPrice: Number(item.unitPrice) || 0,
    })),
    subtotal: Number(order.subtotal) || 0,
    deliveryFee: Number(order.deliveryFee) || 0,
    discount: Number(order.discount) || 0,
    total: Number(order.total) || 0,
    createdAt: order.createdAt?.toISOString?.() || null,
    updatedAt: order.updatedAt?.toISOString?.() || null,
    shippingAddress: includeAddress ? order.shippingAddress || {} : null,
    notes: includeAddress ? order.notes || "" : "",
  };
}

export async function getCustomerOverview(userId) {
  await connectDB();
  const customerId = requireUserId(userId);
  const filter = { customer: customerId };

  const [user, totalOrders, activeOrders, deliveredOrders, reviewCount, recent] =
    await Promise.all([
      User.findOne({ _id: customerId, role: "user", status: "active" })
        .select("name email phone addresses wishlist")
        .lean(),
      Order.countDocuments(filter),
      Order.countDocuments({ ...filter, status: { $in: activeOrderStatuses } }),
      Order.countDocuments({ ...filter, status: "delivered" }),
      Review.countDocuments({ user: customerId }),
      Order.find(filter).select("orderNumber status total items createdAt")
        .sort({ createdAt: -1 }).limit(5).lean(),
    ]);

  if (!user) throw new Error("Customer account not found.");

  return {
    customer: {
      name: user.name || "",
      email: user.email,
      phone: user.phone || "",
    },
    stats: {
      totalOrders,
      activeOrders,
      deliveredOrders,
      wishlistCount: user.wishlist?.length || 0,
      reviewCount,
      addressCount: user.addresses?.length || 0,
    },
    recentOrders: recent.map(serializeOrder),
    wishlistProducts: await Product.find({
      _id: { $in: (user.wishlist || []).slice(0, 4) },
      status: "active",
      deletedAt: null,
    })
      .select("name slug price compareAtPrice images stock reservedStock")
      .lean()
      .then((products) => {
        const productMap = new Map(products.map((product) => [String(product._id), product]));
        return (user.wishlist || [])
          .slice(0, 4)
          .map((id) => productMap.get(String(id)))
          .filter(Boolean)
          .map((product) => ({
            ...product,
            _id: String(product._id),
            stock: Math.max(0, Number(product.stock || 0) - Number(product.reservedStock || 0)),
          }));
      }),
  };
}

export async function getCustomerProfile(userId) {
  await connectDB();
  const customer = await User.findOne({
    _id: requireUserId(userId),
    role: "user",
    status: "active",
  }).select("name email phone authProviders").lean();

  if (!customer) throw new Error("Customer account not found.");
  return {
    _id: String(customer._id),
    name: customer.name || "",
    email: customer.email,
    phone: customer.phone || "",
    authProviders: customer.authProviders || [],
  };
}

export async function updateCustomerProfile(userId, input) {
  await connectDB();
  const name = String(input?.name || "").trim();
  const phone = normalizePhone(input?.phone);

  if (name.length < 2 || name.length > 80) {
    throw new Error("Name must be between 2 and 80 characters.");
  }
  if (phone && !phonePattern.test(phone)) {
    throw new Error("Enter a valid Bangladesh mobile number.");
  }

  const customer = await User.findOneAndUpdate(
    { _id: requireUserId(userId), role: "user", status: "active" },
    { $set: { name, phone: phone || null } },
    { new: true, runValidators: true },
  ).select("name email phone").lean();

  if (!customer) throw new Error("Customer account not found.");
  return { name: customer.name, email: customer.email, phone: customer.phone || "" };
}

function normalizeAddress(input) {
  const address = {
    label: String(input?.label || "Home").trim(),
    name: String(input?.name || "").trim(),
    phone: normalizePhone(input?.phone),
    email: String(input?.email || "").trim().toLowerCase(),
    division: String(input?.division || "").trim(),
    district: String(input?.district || "").trim(),
    area: String(input?.area || "").trim(),
    address: String(input?.address || "").trim(),
  };

  if (!address.label || address.label.length > 30) throw new Error("Enter a short address label.");
  if (address.name.length < 2 || address.name.length > 80) throw new Error("Enter a valid recipient name.");
  if (!phonePattern.test(address.phone)) throw new Error("Enter a valid Bangladesh mobile number.");
  if (address.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email)) throw new Error("Enter a valid email address.");
  if (!address.division || !address.district || !address.area) throw new Error("Select division, district and area.");
  if (address.address.length < 5 || address.address.length > 500) throw new Error("Street address must be 5–500 characters.");
  return address;
}

export async function saveCustomerAddress(userId, input) {
  await connectDB();
  const customer = await User.findOne({
    _id: requireUserId(userId),
    role: "user",
    status: "active",
  });
  if (!customer) throw new Error("Customer account not found.");

  const addressId = String(input?.addressId || "");
  const address = normalizeAddress(input);
  const makeDefault = input?.isDefault === "true" || input?.isDefault === true;

  if (addressId && !mongoose.isValidObjectId(addressId)) throw new Error("Invalid address.");
  if (!addressId && customer.addresses.length >= 10) throw new Error("You can save up to 10 delivery addresses.");

  if (makeDefault || customer.addresses.length === 0) {
    customer.addresses.forEach((item) => { item.isDefault = false; });
  }

  if (addressId) {
    const existing = customer.addresses.id(addressId);
    if (!existing) throw new Error("Address not found.");
    Object.assign(existing, address);
    if (makeDefault) existing.isDefault = true;
  } else {
    customer.addresses.push({ ...address, isDefault: makeDefault || customer.addresses.length === 0 });
  }

  await customer.save();
  return customer.addresses.map((item) => ({
    _id: String(item._id),
    ...addressFields(item),
    isDefault: Boolean(item.isDefault),
  }));
}

function addressFields(item) {
  return {
    label: item.label,
    name: item.name,
    phone: item.phone,
    email: item.email || "",
    division: item.division,
    district: item.district,
    area: item.area,
    address: item.address,
  };
}

export async function getCustomerAddresses(userId) {
  await connectDB();
  const customer = await User.findOne({
    _id: requireUserId(userId),
    role: "user",
    status: "active",
  }).select("addresses").lean();
  if (!customer) throw new Error("Customer account not found.");
  return (customer.addresses || []).map((item) => ({
    _id: String(item._id),
    ...addressFields(item),
    isDefault: Boolean(item.isDefault),
  }));
}

export async function deleteCustomerAddress(userId, addressId) {
  await connectDB();
  if (!mongoose.isValidObjectId(addressId)) throw new Error("Invalid address.");
  const customer = await User.findOne({
    _id: requireUserId(userId),
    role: "user",
    status: "active",
  });
  if (!customer) throw new Error("Customer account not found.");

  const address = customer.addresses.id(addressId);
  if (!address) throw new Error("Address not found.");
  const wasDefault = address.isDefault;
  customer.addresses.pull(addressId);
  if (wasDefault && customer.addresses.length) customer.addresses[0].isDefault = true;
  await customer.save();
}

export async function setDefaultCustomerAddress(userId, addressId) {
  await connectDB();
  if (!mongoose.isValidObjectId(addressId)) throw new Error("Invalid address.");
  const customer = await User.findOne({
    _id: requireUserId(userId),
    role: "user",
    status: "active",
  });
  if (!customer) throw new Error("Customer account not found.");
  const address = customer.addresses.id(addressId);
  if (!address) throw new Error("Address not found.");
  customer.addresses.forEach((item) => { item.isDefault = String(item._id) === String(addressId); });
  await customer.save();
}

export async function getCustomerOrders(userId, page = 1) {
  await connectDB();
  const customerId = requireUserId(userId);
  const safePage = Math.max(1, Math.min(Number(page) || 1, 1000));
  const limit = 10;
  const filter = { customer: customerId };
  const [orders, total] = await Promise.all([
    Order.find(filter).select("orderNumber status paymentMethod paymentStatus items subtotal deliveryFee discount total createdAt updatedAt").sort({ createdAt: -1 }).skip((safePage - 1) * limit).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);
  return {
    items: orders.map(serializeOrder),
    pagination: { page: safePage, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getCustomerOrderDetails(userId, orderNumber) {
  await connectDB();
  const order = await Order.findOne({
    customer: requireUserId(userId),
    orderNumber: String(orderNumber || "").trim().toUpperCase(),
  }).populate("items.product", "slug").lean();
  return order ? serializeOrder(order, { includeAddress: true }) : null;
}

export async function cancelCustomerOrder(userId, orderId) {
  await connectDB();
  if (!mongoose.isValidObjectId(orderId)) throw new Error("Invalid order.");
  const customerId = requireUserId(userId);
  const order = await Order.findOne({
    _id: orderId,
    customer: customerId,
    status: { $in: ["pending", "confirmed", "processing"] },
  }).select("_id");
  if (!order) throw new Error("This order can no longer be cancelled.");
  await cancelOrder(order._id, customerId);
}

export async function getCustomerReviews(userId) {
  await connectDB();
  const reviews = await Review.find({ user: requireUserId(userId) })
    .select("product rating title comment status createdAt")
    .populate("product", "name slug images")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return reviews.map((review) => ({
    _id: String(review._id),
    product: review.product ? {
      name: review.product.name,
      slug: review.product.slug,
      image: review.product.images?.[0]?.url || "",
    } : null,
    rating: review.rating,
    title: review.title || "",
    comment: review.comment,
    status: review.status,
    createdAt: review.createdAt?.toISOString?.() || null,
  }));
}

export async function getCustomerWishlist(userId) {
  await connectDB();
  const customer = await User.findOne({
    _id: requireUserId(userId),
    role: "user",
    status: "active",
  }).select("wishlist").lean();
  if (!customer) throw new Error("Customer account not found.");

  const products = await Product.find({
    _id: { $in: customer.wishlist || [] },
    status: "active",
    deletedAt: null,
  }).select("name slug price compareAtPrice images stock reservedStock").lean();

  const productMap = new Map(products.map((product) => [String(product._id), product]));
  return (customer.wishlist || [])
    .map((id) => productMap.get(String(id)))
    .filter(Boolean)
    .map((product) => {
      const stock = Math.max(0, Number(product.stock || 0) - Number(product.reservedStock || 0));
      return {
        _id: String(product._id),
        name: product.name,
        slug: product.slug,
        price: Number(product.price) || 0,
        compareAtPrice: Number(product.compareAtPrice) || 0,
        image: product.images?.[0]?.url || "",
        stock,
      };
    });
}

export async function isProductWishlisted(userId, productId) {
  await connectDB();
  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(productId)) return false;
  return Boolean(await User.exists({
    _id: userId,
    role: "user",
    wishlist: new mongoose.Types.ObjectId(productId),
  }));
}

export async function setCustomerWishlist(userId, productId, shouldSave) {
  await connectDB();
  const customerId = requireUserId(userId);
  if (!mongoose.isValidObjectId(productId)) throw new Error("Invalid product.");
  const productExists = await Product.exists({
    _id: productId,
    status: "active",
    deletedAt: null,
  });
  if (!productExists) throw new Error("This product is no longer available.");

  if (shouldSave) {
    const customer = await User.findOne({ _id: customerId, role: "user", status: "active" }).select("wishlist");
    if (!customer) throw new Error("Customer account not found.");
    if (!customer.wishlist.some((id) => String(id) === String(productId)) && customer.wishlist.length >= 100) {
      throw new Error("Your wishlist can contain up to 100 products.");
    }
    await User.updateOne({ _id: customerId }, { $addToSet: { wishlist: productId } });
    return true;
  }

  await User.updateOne({ _id: customerId, role: "user" }, { $pull: { wishlist: productId } });
  return false;
}

export async function trackOrderByPhone(orderNumber, phoneInput) {
  await connectDB();
  const number = String(orderNumber || "").trim().toUpperCase();
  const phone = normalizePhone(phoneInput);
  if (!/^HC-[A-Z0-9]+-[A-F0-9]{6}$/.test(number)) throw new Error("Enter a valid HajjiCare order number.");
  if (!phonePattern.test(phone)) throw new Error("Enter the mobile number used at checkout.");

  const digits = phone.replace(/\D/g, "");
  const candidates = new Set([phone, digits]);
  if (digits.startsWith("880")) candidates.add("0" + digits.slice(3));
  if (digits.startsWith("0")) candidates.add("88" + digits.slice(1));
  const order = await Order.findOne({
    orderNumber: number,
    $or: [
      { "customerDetails.phone": { $in: [...candidates] } },
      { "shippingAddress.phone": { $in: [...candidates] } },
    ],
  }).select("orderNumber status items total createdAt updatedAt").lean();

  if (!order) throw new Error("We couldn't find an order matching those details.");
  return {
    orderNumber: order.orderNumber,
    status: order.status,
    total: Number(order.total) || 0,
    createdAt: order.createdAt?.toISOString?.() || null,
    updatedAt: order.updatedAt?.toISOString?.() || null,
    items: (order.items || []).map((item) => ({
      name: item.name,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice) || 0,
      image: item.image || "",
    })),
  };
}
