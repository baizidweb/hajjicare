"use server";

import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Review from "@/models/Review";
import Product from "@/models/Product";
import Order from "@/models/Order";
import { getCurrentUser } from "@/lib/auth/get-current-user";

export async function submitProductReviewAction(_previousState, formData) {
  const user = await getCurrentUser();

  if (!user || user.role !== "user") {
    return {
      success: false,
      code: "UNAUTHENTICATED",
      message: "Please sign in to share your product experience.",
    };
  }

  const productId = String(formData.get("productId") || "");
  const slug = String(formData.get("slug") || "");
  const rating = Number(formData.get("rating"));
  const title = String(formData.get("title") || "").trim();
  const comment = String(formData.get("comment") || "").trim();

  if (!mongoose.isValidObjectId(productId)) {
    return { success: false, message: "This product could not be identified." };
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { success: false, message: "Please select a star rating." };
  }

  if (title.length > 120) {
    return { success: false, message: "Review title must be 120 characters or less." };
  }

  if (comment.length < 10 || comment.length > 2000) {
    return {
      success: false,
      message: "Your review must be between 10 and 2,000 characters.",
    };
  }

  await connectDB();

  const product = await Product.findOne({
    _id: productId,
    slug,
    status: "active",
  }).select("_id");

  if (!product) {
    return { success: false, message: "This product is no longer available." };
  }

  const verifiedPurchase = await Order.exists({
    customer: user._id,
    status: "delivered",
    "items.product": product._id,
  });

  if (!verifiedPurchase) {
    return {
      success: false,
      message: "You can review this product after your order has been delivered.",
    };
  }

  try {
    await Review.create({
      product: product._id,
      user: user._id,
      rating,
      title,
      comment,
      status: "pending",
    });
  } catch (error) {
    if (error?.code === 11000) {
      return {
        success: false,
        code: "DUPLICATE",
        message: "You have already submitted a review for this product.",
      };
    }

    console.error("Product review submission failed:", error);
    return {
      success: false,
      message: "We could not submit your review. Please try again.",
    };
  }

  revalidatePath("/product/" + slug);

  return {
    success: true,
    message: "Thank you! Your review has been submitted for approval.",
  };
}
