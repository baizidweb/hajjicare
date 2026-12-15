import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";

import User from "../models/User.js";
import RateLimit from "../models/RateLimit.js";
import Cart from "../models/Cart.js";
import Category from "../models/Category.js";
import Coupon from "../models/Coupon.js";
import Order from "../models/Order.js";
import InventoryLog from "../models/InventoryLog.js";
import Product from "../models/Product.js";
import { connectDB } from "../lib/mongodb.js";
import { consumeRateLimit } from "../services/rateLimitService.js";
import { findOrCreateGoogleUser } from "../services/authService.js";
import { createOrderFromCart } from "../services/checkoutService.js";
import { updateOrderStatus } from "../services/orderService.js";
import { adjustInventory } from "../services/inventoryService.js";
import { addCartItem, updateCartItem } from "../services/cartService.js";
import {
  getHomepageProducts,
  getProductBySlug,
  getProducts,
} from "../services/productService.js";

const testEmails = [];
const checkoutUserIds = [];
const checkoutProductIds = [];
const checkoutCategoryIds = [];
const checkoutCouponCodes = [];

test.before(async () => {
  if (!process.env.MONGODB_URI) return;

  process.env.SESSION_SECRET ||= "test-session-secret-value-with-more-than-32-characters";
  await connectDB();
  await Promise.all([
    User.init(),
    RateLimit.init(),
    Cart.init(),
    Category.init(),
    Coupon.init(),
    Order.init(),
    Product.init(),
    InventoryLog.init(),
  ]);
});

test.after(async () => {
  if (process.env.MONGODB_URI) {
    if (checkoutUserIds.length) {
      await Order.deleteMany({ user: { $in: checkoutUserIds } });
      await Cart.deleteMany({ user: { $in: checkoutUserIds } });
    }
    if (checkoutProductIds.length) {
      await InventoryLog.deleteMany({ product: { $in: checkoutProductIds } });
      await Product.deleteMany({ _id: { $in: checkoutProductIds } });
    }
    if (checkoutCategoryIds.length) {
      await Category.deleteMany({ _id: { $in: checkoutCategoryIds } });
    }
    if (checkoutCouponCodes.length) {
      await Coupon.deleteMany({ code: { $in: checkoutCouponCodes } });
    }
    if (testEmails.length) {
      await User.deleteMany({ email: { $in: testEmails } });
    }
  }

  await mongoose.disconnect();
});

test(
  "rate limiter counts concurrent requests atomically",
  { skip: !process.env.MONGODB_URI },
  async () => {
    process.env.SESSION_SECRET ||= "test-session-secret-value-with-more-than-32-characters";

    const identifier = "rate-limit-test-" + randomUUID();
    const attempts = await Promise.all(
      Array.from({ length: 12 }, () =>
        consumeRateLimit({
          scope: "test:concurrency",
          identifier,
          limit: 5,
          windowMs: 60_000,
        })
      )
    );

    assert.equal(attempts.filter((attempt) => attempt.allowed).length, 5);
    assert.equal(attempts.filter((attempt) => !attempt.allowed).length, 7);
  }
);

test(
  "Google sign-in links a verified email without changing account identity",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const email = "google-link-" + randomUUID() + "@example.test";
    const googleId = "google-" + randomUUID();
    testEmails.push(email);

    await User.create({
      name: "Existing Customer",
      email,
      authProviders: ["password"],
      role: "user",
      status: "active",
    });

    const result = await findOrCreateGoogleUser({
      googleId,
      email,
      name: "Google Customer",
    });

    const storedUser = await User.findOne({ email }).select("+googleId");

    assert.equal(String(result._id), String(storedUser._id));
    assert.equal(storedUser.googleId, googleId);
    assert.equal(storedUser.emailVerified, true);
    assert.deepEqual([...storedUser.authProviders].sort(), ["google", "password"]);
  }
);

test(
  "Google sign-in cannot overwrite a different linked Google identity",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const email = "google-conflict-" + randomUUID() + "@example.test";
    const originalGoogleId = "google-original-" + randomUUID();
    testEmails.push(email);

    await User.create({
      name: "Linked Customer",
      email,
      googleId: originalGoogleId,
      emailVerified: true,
      authProviders: ["google"],
      role: "user",
      status: "active",
    });

    await assert.rejects(
      findOrCreateGoogleUser({
        googleId: "google-other-" + randomUUID(),
        email,
        name: "Different Google User",
      }),
      /GOOGLE_ACCOUNT_CONFLICT/
    );

    const storedUser = await User.findOne({ email }).select("+googleId");
    assert.equal(storedUser.googleId, originalGoogleId);
  }
);

test(
  "concurrent Google account creation cannot replace the winning identity",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const email = "google-race-" + randomUUID() + "@example.test";
    testEmails.push(email);

    const attempts = await Promise.allSettled([
      findOrCreateGoogleUser({
        googleId: "google-race-a-" + randomUUID(),
        email,
        name: "Customer A",
      }),
      findOrCreateGoogleUser({
        googleId: "google-race-b-" + randomUUID(),
        email,
        name: "Customer B",
      }),
    ]);

    assert.equal(
      attempts.filter((attempt) => attempt.status === "fulfilled").length,
      1
    );
    assert.equal(
      attempts.filter((attempt) => attempt.status === "rejected").length,
      1
    );

    const storedUser = await User.findOne({ email }).select("+googleId");
    assert.ok(storedUser.googleId);
  }
);


async function createCheckoutFixture({ stock = 5, quantity = 2, price = 100 } = {}) {
  const suffix = randomUUID();
  const email = "checkout-" + suffix + "@example.test";
  const user = await User.create({
    name: "Checkout Customer",
    email,
    authProviders: ["password"],
    role: "user",
    status: "active",
  });
  testEmails.push(email);
  checkoutUserIds.push(user._id);

  const category = await Category.create({
    name: "Checkout " + suffix.slice(0, 8),
    slug: "checkout-" + suffix,
  });
  checkoutCategoryIds.push(category._id);

  const product = await Product.create({
    name: "Test Product " + suffix.slice(0, 8),
    slug: "test-product-" + suffix,
    sku: "TST-" + suffix.slice(0, 8).toUpperCase(),
    category: category._id,
    price,
    stock: { quantity: stock, lowStockThreshold: 1 },
    status: "active",
  });
  checkoutProductIds.push(product._id);

  await Cart.create({
    user: user._id,
    items: [{ product: product._id, quantity }],
  });

  return { user, product };
}

const checkoutAddress = {
  fullName: "Checkout Customer",
  phone: "01712345678",
  address: "House 10, Road 5",
  area: "Dhanmondi",
  city: "Dhaka",
  note: "",
};

test(
  "checkout reserves stock, redeems a coupon and clears the cart atomically",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const { user, product } = await createCheckoutFixture();
    const couponCode = "TST" + randomUUID().slice(0, 8).toUpperCase();
    checkoutCouponCodes.push(couponCode);

    await Coupon.create({
      code: couponCode,
      type: "percentage",
      value: 10,
      minOrder: 100,
      maxDiscount: 50,
      usageLimit: 1,
      usedCount: 0,
      startsAt: new Date(Date.now() - 60_000),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      isActive: true,
    });

    const orderId = await createOrderFromCart({
      userId: user._id,
      address: checkoutAddress,
      couponCode,
    });

    const order = await Order.findById(orderId).lean();
    const updatedProduct = await Product.findById(product._id).lean();
    const cart = await Cart.findOne({ user: user._id });
    const coupon = await Coupon.findOne({ code: couponCode }).lean();

    assert.equal(order.subtotal, 200);
    assert.equal(order.discount, 20);
    assert.equal(order.deliveryCharge, 70);
    assert.equal(order.total, 250);
    assert.equal(order.paymentMethod, "cod");
    assert.equal(updatedProduct.stock.quantity, 3);
    assert.equal(cart, null);
    assert.equal(coupon.usedCount, 1);
  }
);

test(
  "failed checkout rolls back stock changes and keeps the cart",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const { user, product } = await createCheckoutFixture({
      stock: 5,
      quantity: 1,
    });
    const suffix = randomUUID();
    const unavailableProduct = await Product.create({
      name: "Unavailable Test Product " + suffix.slice(0, 8),
      slug: "unavailable-test-product-" + suffix,
      sku: "LOW-" + suffix.slice(0, 8).toUpperCase(),
      category: product.category,
      price: 50,
      stock: { quantity: 1, lowStockThreshold: 1 },
      status: "active",
    });
    checkoutProductIds.push(unavailableProduct._id);

    await Cart.updateOne(
      { user: user._id },
      { $push: { items: { product: unavailableProduct._id, quantity: 2 } } }
    );

    await assert.rejects(
      createOrderFromCart({
        userId: user._id,
        address: checkoutAddress,
      }),
      /does not have enough stock/
    );

    const updatedProduct = await Product.findById(product._id).lean();
    const updatedUnavailableProduct = await Product.findById(unavailableProduct._id).lean();
    const cart = await Cart.findOne({ user: user._id });
    const orderCount = await Order.countDocuments({ user: user._id });

    assert.equal(updatedProduct.stock.quantity, 5);
    assert.equal(updatedUnavailableProduct.stock.quantity, 1);
    assert.ok(cart);
    assert.equal(orderCount, 0);
  }
);

test(
  "coupon usage limit cannot be exceeded by concurrent checkouts",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const first = await createCheckoutFixture({ stock: 3, quantity: 1 });
    const second = await createCheckoutFixture({ stock: 3, quantity: 1 });
    const couponCode = "RACE" + randomUUID().slice(0, 6).toUpperCase();
    checkoutCouponCodes.push(couponCode);

    await Coupon.create({
      code: couponCode,
      type: "fixed",
      value: 10,
      minOrder: 0,
      usageLimit: 1,
      usedCount: 0,
      startsAt: new Date(Date.now() - 60_000),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      isActive: true,
    });

    const results = await Promise.allSettled([
      createOrderFromCart({
        userId: first.user._id,
        address: checkoutAddress,
        couponCode,
      }),
      createOrderFromCart({
        userId: second.user._id,
        address: checkoutAddress,
        couponCode,
      }),
    ]);

    assert.equal(
      results.filter((result) => result.status === "fulfilled").length,
      1
    );
    assert.equal(
      results.filter((result) => result.status === "rejected").length,
      1
    );

    const coupon = await Coupon.findOne({ code: couponCode }).lean();
    const orderCount = await Order.countDocuments({
      user: { $in: [first.user._id, second.user._id] },
    });

    assert.equal(coupon.usedCount, 1);
    assert.equal(orderCount, 1);
  }
);


test(
  "cancelling an order restores stock once and writes an inventory audit log",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const { user, product } = await createCheckoutFixture({
      stock: 5,
      quantity: 2,
    });
    const orderId = await createOrderFromCart({
      userId: user._id,
      address: checkoutAddress,
    });

    const reservedProduct = await Product.findById(product._id).lean();
    assert.equal(reservedProduct.stock.quantity, 3);

    await updateOrderStatus({
      orderId,
      status: "cancelled",
      note: "Customer cancellation",
      changedBy: user._id,
    });

    const restoredProduct = await Product.findById(product._id).lean();
    const logsAfterCancel = await InventoryLog.find({
      product: product._id,
    }).lean();

    assert.equal(restoredProduct.stock.quantity, 5);
    assert.equal(logsAfterCancel.length, 1);
    assert.equal(logsAfterCancel[0].delta, 2);
    assert.equal(logsAfterCancel[0].previousQuantity, 3);
    assert.equal(logsAfterCancel[0].newQuantity, 5);

    await updateOrderStatus({
      orderId,
      status: "cancelled",
      note: "Repeated cancellation",
      changedBy: user._id,
    });

    const finalProduct = await Product.findById(product._id).lean();
    const finalLogs = await InventoryLog.find({
      product: product._id,
    }).lean();

    assert.equal(finalProduct.stock.quantity, 5);
    assert.equal(finalLogs.length, 1);
  }
);

test(
  "order status workflow rejects invalid transitions and marks delivered COD orders paid",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const { user, product } = await createCheckoutFixture({
      stock: 5,
      quantity: 1,
    });
    const orderId = await createOrderFromCart({
      userId: user._id,
      address: checkoutAddress,
    });

    await assert.rejects(
      updateOrderStatus({
        orderId,
        status: "delivered",
        changedBy: user._id,
      }),
      /Cannot change order from pending to delivered/
    );

    await updateOrderStatus({
      orderId,
      status: "confirmed",
      changedBy: user._id,
    });
    await updateOrderStatus({
      orderId,
      status: "processing",
      changedBy: user._id,
    });
    await updateOrderStatus({
      orderId,
      status: "shipped",
      changedBy: user._id,
    });
    await updateOrderStatus({
      orderId,
      status: "delivered",
      changedBy: user._id,
    });

    const order = await Order.findById(orderId).lean();
    const unchangedProduct = await Product.findById(product._id).lean();

    assert.equal(order.status, "delivered");
    assert.equal(order.paymentStatus, "paid");
    assert.equal(unchangedProduct.stock.quantity, 4);
  }
);


test(
  "inventory service applies adjustments and writes exact audit quantities",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const { user, product } = await createCheckoutFixture({
      stock: 5,
      quantity: 1,
    });

    const increase = await adjustInventory({
      productId: product._id,
      delta: 3,
      reason: "Receiving stock",
      changedBy: user._id,
    });

    const decrease = await adjustInventory({
      productId: product._id,
      delta: -4,
      reason: "Damaged stock",
      changedBy: user._id,
    });

    const logs = await InventoryLog.find({
      product: product._id,
    }).sort({ createdAt: 1 }).lean();

    assert.deepEqual(
      [increase.previousQuantity, increase.newQuantity],
      [5, 8]
    );
    assert.deepEqual(
      [decrease.previousQuantity, decrease.newQuantity],
      [8, 4]
    );
    assert.equal(logs.length, 2);
    assert.equal(logs[0].delta, 3);
    assert.equal(logs[1].delta, -4);
  }
);

test(
  "inventory service prevents negative stock",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const { user, product } = await createCheckoutFixture({
      stock: 5,
      quantity: 1,
    });

    await assert.rejects(
      adjustInventory({
        productId: product._id,
        delta: -6,
        changedBy: user._id,
      }),
      /stock cannot become negative/
    );

    const storedProduct = await Product.findById(product._id).lean();
    const logs = await InventoryLog.find({ product: product._id }).lean();

    assert.equal(storedProduct.stock.quantity, 5);
    assert.equal(logs.length, 0);
  }
);

test(
  "concurrent inventory deductions cannot oversell stock",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const { user, product } = await createCheckoutFixture({
      stock: 5,
      quantity: 1,
    });

    const results = await Promise.allSettled([
      adjustInventory({
        productId: product._id,
        delta: -4,
        changedBy: user._id,
      }),
      adjustInventory({
        productId: product._id,
        delta: -4,
        changedBy: user._id,
      }),
    ]);

    assert.equal(
      results.filter((result) => result.status === "fulfilled").length,
      1
    );
    assert.equal(
      results.filter((result) => result.status === "rejected").length,
      1
    );

    const storedProduct = await Product.findById(product._id).lean();
    const logs = await InventoryLog.find({ product: product._id }).lean();

    assert.equal(storedProduct.stock.quantity, 1);
    assert.equal(logs.length, 1);
  }
);


test(
  "concurrent first cart additions create one cart and preserve every quantity",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const { user, product } = await createCheckoutFixture({
      stock: 10,
      quantity: 1,
    });
    await Cart.deleteOne({ user: user._id });

    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        addCartItem({
          userId: user._id,
          productId: product._id,
          quantity: 1,
        })
      )
    );

    const cart = await Cart.findOne({ user: user._id }).lean();

    assert.equal(results.length, 5);
    assert.equal(cart.items.length, 1);
    assert.equal(cart.items[0].quantity, 5);
  }
);

test(
  "concurrent cart additions cannot exceed available stock",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const { user, product } = await createCheckoutFixture({
      stock: 5,
      quantity: 1,
    });
    await Cart.deleteOne({ user: user._id });

    const results = await Promise.allSettled(
      Array.from({ length: 6 }, () =>
        addCartItem({
          userId: user._id,
          productId: product._id,
          quantity: 1,
        })
      )
    );

    const cart = await Cart.findOne({ user: user._id }).lean();

    assert.equal(
      results.filter((result) => result.status === "fulfilled").length,
      5
    );
    assert.equal(
      results.filter((result) => result.status === "rejected").length,
      1
    );
    assert.equal(cart.items[0].quantity, 5);
  }
);

test(
  "cart quantity updates and removal use atomic item operations",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const { user, product } = await createCheckoutFixture({
      stock: 10,
      quantity: 1,
    });

    await updateCartItem({
      userId: user._id,
      productId: product._id,
      quantity: 4,
    });

    let cart = await Cart.findOne({ user: user._id }).lean();
    assert.equal(cart.items[0].quantity, 4);

    await updateCartItem({
      userId: user._id,
      productId: product._id,
      quantity: 0,
    });

    cart = await Cart.findOne({ user: user._id }).lean();
    assert.equal(cart.items.length, 0);
  }
);


test(
  "storefront product queries exclude inactive categories and hidden products",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const suffix = randomUUID();
    const activeCategory = await Category.create({
      name: "Visible Category " + suffix.slice(0, 8),
      slug: "visible-category-" + suffix,
      isActive: true,
    });
    const inactiveCategory = await Category.create({
      name: "Hidden Category " + suffix.slice(0, 8),
      slug: "hidden-category-" + suffix,
      isActive: false,
    });
    checkoutCategoryIds.push(activeCategory._id, inactiveCategory._id);

    const activeProduct = await Product.create({
      name: "Storefront Unique " + suffix.slice(0, 8),
      slug: "storefront-visible-" + suffix,
      sku: "VIS-" + suffix.slice(0, 8).toUpperCase(),
      category: activeCategory._id,
      price: 120,
      stock: { quantity: 5, lowStockThreshold: 1 },
      status: "active",
      isFeatured: true,
    });
    const inactiveProduct = await Product.create({
      name: "Hidden Storefront " + suffix.slice(0, 8),
      slug: "storefront-hidden-" + suffix,
      sku: "HID-" + suffix.slice(0, 8).toUpperCase(),
      category: inactiveCategory._id,
      price: 90,
      stock: { quantity: 5, lowStockThreshold: 1 },
      status: "active",
      isFeatured: true,
    });
    const archivedProduct = await Product.create({
      name: "Archived Storefront " + suffix.slice(0, 8),
      slug: "storefront-archived-" + suffix,
      sku: "ARC-" + suffix.slice(0, 8).toUpperCase(),
      category: activeCategory._id,
      price: 80,
      stock: { quantity: 5, lowStockThreshold: 1 },
      status: "archived",
    });
    checkoutProductIds.push(
      activeProduct._id,
      inactiveProduct._id,
      archivedProduct._id
    );

    const listing = await getProducts({
      search: "Unique",
      category: activeCategory._id,
      sort: "price_low",
      page: 1,
      limit: 1,
    });
    const hiddenCategoryListing = await getProducts({
      category: inactiveCategory._id,
    });
    const homepageProducts = await getHomepageProducts({
      filter: { isFeatured: true },
      limit: 48,
    });

    assert.equal(listing.total, 1);
    assert.equal(listing.items.length, 1);
    assert.equal(listing.items[0].slug, activeProduct.slug);
    assert.equal(listing.pages, 1);
    assert.deepEqual(hiddenCategoryListing, {
      items: [],
      total: 0,
      page: 1,
      pages: 0,
    });
    assert.equal(await getProductBySlug(activeProduct.slug) !== null, true);
    assert.equal(await getProductBySlug(inactiveProduct.slug), null);
    assert.ok(homepageProducts.some((item) => item.slug === activeProduct.slug));
    assert.ok(!homepageProducts.some((item) => item.slug === inactiveProduct.slug));
    assert.ok(!homepageProducts.some((item) => item.slug === archivedProduct.slug));
  }
);
