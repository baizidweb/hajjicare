"use server";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import Product from "@/models/Product";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import Review from "@/models/Review";
import Wishlist from "@/models/Wishlist";
import { createOrderFromCart } from "@/services/checkoutService";
export async function addToCartAction(formData) { const user = await requireUser(); const productId = String(formData.get("productId") || ""); const quantity = Number(formData.get("quantity") || 1); if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw new Error("Quantity must be between 1 and 99."); if (!mongoose.isValidObjectId(productId)) throw new Error("Invalid product."); await connectDB(); const product = await Product.findOne({ _id: productId, status: "active", "stock.quantity": { $gte: quantity } }).select("_id"); if (!product) throw new Error("Product is unavailable or out of stock."); let cart = await Cart.findOne({ user: user._id }); if (!cart) cart = new Cart({ user: user._id, items: [] }); const existing = cart.items.find((item) => String(item.product) === productId); if (existing) { const nextQuantity = existing.quantity + quantity; const latestProduct = await Product.findOne({ _id: productId, status: "active", "stock.quantity": { $gte: nextQuantity } }).select("_id"); if (!latestProduct) throw new Error("Requested quantity exceeds available stock."); existing.quantity = nextQuantity; } else { cart.items.push({ product: product._id, quantity }); } await cart.save(); revalidatePath("/cart"); }
export async function updateCartItemAction(formData) { const user = await requireUser(); const productId = String(formData.get("productId") || ""); const quantity = Number(formData.get("quantity")); if (!mongoose.isValidObjectId(productId) || !Number.isInteger(quantity)) throw new Error("Invalid cart item."); await connectDB(); const cart = await Cart.findOne({ user: user._id }); if (!cart) return; if (quantity > 99) throw new Error("Quantity cannot exceed 99."); if (quantity > 0) { const product = await Product.findOne({ _id: productId, status: "active", "stock.quantity": { $gte: quantity } }).select("_id"); if (!product) throw new Error("Requested quantity exceeds available stock."); } if (quantity <= 0) cart.items = cart.items.filter((item) => String(item.product) !== productId); else { const item = cart.items.find((entry) => String(entry.product) === productId); if (item) item.quantity = quantity; } await cart.save(); revalidatePath("/cart"); }
export async function placeOrderAction(formData) {
  const user = await requireUser();
  const address = {
    fullName: String(formData.get("fullName") || "").trim(),
    phone: String(formData.get("phone") || "").trim(),
    address: String(formData.get("address") || "").trim(),
    area: String(formData.get("area") || "").trim(),
    city: String(formData.get("city") || "").trim(),
    note: String(formData.get("note") || "").trim(),
  };

  if (
    Object.entries(address).some(
      ([key, value]) => key !== "note" && !value
    )
  ) {
    redirect(
      "/checkout?error=" +
        encodeURIComponent("Please complete all required delivery fields.")
    );
  }

  const normalizedPhone = address.phone.replace(/[\\s-]/g, "");

  if (!/^(?:\\+?88)?01[3-9]\\d{8}$/.test(normalizedPhone)) {
    redirect(
      "/checkout?error=" +
        encodeURIComponent("Enter a valid Bangladesh mobile number.")
    );
  }

  address.phone = normalizedPhone;

  const couponCode = String(formData.get("couponCode") || "")
    .trim()
    .toUpperCase();
  const paymentMethod = String(formData.get("paymentMethod") || "cod");

  if (paymentMethod !== "cod") {
    redirect(
      "/checkout?error=" +
        encodeURIComponent(
          "Online payment is not enabled until SSLCommerz credentials and verification endpoints are configured."
        )
    );
  }

  let createdOrderId;

  try {
    createdOrderId = await createOrderFromCart({
      userId: user._id,
      address,
      couponCode,
    });
  } catch (error) {
    const safeMessages = [
      "Your cart is empty.",
      "A product in your cart is unavailable.",
      "Your cart contains an invalid quantity.",
      "Your cart changed during checkout. Please try again.",
      "This coupon is invalid, expired, or does not meet the minimum order amount.",
    ];
    const message =
      safeMessages.includes(error.message) ||
      /does not have enough stock/.test(error.message || "")
        ? error.message
        : "Unable to place your order. Please try again.";

    redirect("/checkout?error=" + encodeURIComponent(message));
  }

  revalidatePath("/cart");
  revalidatePath("/account/orders");
  redirect("/account/orders/" + createdOrderId);
}

export async function submitReviewAction(formData) { const user = await requireUser(); const productId = String(formData.get("productId") || ""); const rating = Number(formData.get("rating")); const comment = String(formData.get("comment") || "").trim(); if (!mongoose.isValidObjectId(productId) || !Number.isInteger(rating) || rating < 1 || rating > 5 || comment.length < 5 || comment.length > 1500) throw new Error("Please provide a valid rating and review."); await connectDB(); const product = await Product.findOne({ _id: productId, status: "active" }).select("_id"); if (!product) throw new Error("Product not found."); const verifiedPurchase = await Order.exists({ user: user._id, status: "delivered", "items.product": product._id }); if (!verifiedPurchase) throw new Error("Only customers with a delivered order can review this product."); try { await Review.create({ product: product._id, user: user._id, rating, title: String(formData.get("title") || "").trim().slice(0, 100), comment, status: "pending" }); } catch (error) { if (error.code === 11000) throw new Error("You have already reviewed this product."); throw error; } revalidatePath(`/products/${String(formData.get("slug") || "")}`); }

export async function toggleWishlistAction(formData){const user=await requireUser();const productId=String(formData.get("productId")||"");const slug=String(formData.get("slug")||"");if(!mongoose.isValidObjectId(productId))throw new Error("Invalid product.");await connectDB();const product=await Product.findOne({_id:productId,status:"active"}).select("_id");if(!product)throw new Error("Product not found.");let wishlist=await Wishlist.findOne({user:user._id});if(!wishlist)wishlist=new Wishlist({user:user._id,products:[]});const exists=wishlist.products.some(id=>String(id)===productId);if(exists)wishlist.products=wishlist.products.filter(id=>String(id)!==productId);else wishlist.products.push(product._id);await wishlist.save();revalidatePath("/wishlist");if(slug)revalidatePath(`/products/${slug}`);}
