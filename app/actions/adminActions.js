"use server";
import mongoose from "mongoose"; import { revalidatePath } from "next/cache"; import { redirect } from "next/navigation"; import { connectDB } from "@/lib/mongodb"; import { requireRole } from "@/lib/auth"; import Product from "@/models/Product"; import Category from "@/models/Category"; import Order from "@/models/Order"; import Review from "@/models/Review"; import Coupon from "@/models/Coupon"; import User from "@/models/User"; import NavigationItem from "@/models/NavigationItem"; import StorePage from "@/models/StorePage"; import MediaAsset from "@/models/MediaAsset"; import InventoryLog from "@/models/InventoryLog";
const text=(fd,key)=>String(fd.get(key)||"").trim(); const number=(fd,key)=>Number(fd.get(key)); const slugify=value=>value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
export async function createProductAction(fd) {
  await requireRole(["admin", "manager"]);
  await connectDB();

  const name = text(fd, "name");
  const sku = text(fd, "sku").toUpperCase();
  const category = text(fd, "category");
  const price = number(fd, "price");
  const stock = number(fd, "stock");
  const compareAtPrice = text(fd, "compareAtPrice") ? number(fd, "compareAtPrice") : null;
  const slug = slugify(text(fd, "slug") || name);
  const lowStockThreshold = text(fd, "lowStockThreshold") ? number(fd, "lowStockThreshold") : 5;

  if (
    name.length < 2 ||
    sku.length < 2 ||
    !slug ||
    !mongoose.isValidObjectId(category) ||
    !Number.isFinite(price) || price < 0 ||
    (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice <= price)) ||
    !Number.isInteger(stock) || stock < 0 ||
    !Number.isInteger(lowStockThreshold) || lowStockThreshold < 0
  ) {
    throw new Error("Check the product name, SKU, category, price and stock values.");
  }

  if (!(await Category.exists({ _id: category, isActive: true }))) {
    throw new Error("Select an active product category.");
  }

  const imageUrls = text(fd, "images").split("\n").map((url) => url.trim()).filter(Boolean);
  if (imageUrls.length > 12) throw new Error("A product can have a maximum of 12 images.");
  for (const url of imageUrls) {
    let parsed;
    try { parsed = new URL(url); } catch { throw new Error("Invalid product image URL."); }
    if (parsed.protocol !== "https:" || !["res.cloudinary.com", "images.unsplash.com"].includes(parsed.hostname)) {
      throw new Error("Use HTTPS Cloudinary or Unsplash image URLs.");
    }
  }

  try {
    await Product.create({
      name, slug, sku, category, price, compareAtPrice,
      shortDescription: text(fd, "shortDescription"),
      description: text(fd, "description"),
      images: imageUrls.map((url, index) => ({ url, isPrimary: index === 0 })),
      stock: { quantity: stock, lowStockThreshold },
      status: ["active", "archived"].includes(text(fd, "status")) ? text(fd, "status") : "draft",
      isFeatured: fd.get("isFeatured") === "on",
      isBestSeller: fd.get("isBestSeller") === "on",
      isNewArrival: fd.get("isNewArrival") === "on",
    });
  } catch (error) {
    if (error.code === 11000) throw new Error("This product slug or SKU is already in use.");
    throw error;
  }

  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
  redirect("/admin/products");
}
export async function createCategoryAction(fd){await requireRole(["admin","manager"]);await connectDB();const name=text(fd,"name"),slug=slugify(text(fd,"slug")||name);if(name.length<2||!slug)throw new Error("Category name is required.");await Category.create({name,slug,description:text(fd,"description"),sortOrder:Math.max(0,number(fd,"sortOrder")||0),isActive:fd.get("isActive")==="on",showInNavigation:fd.get("showInNavigation")==="on",showInFooter:fd.get("showInFooter")==="on",showInHomepage:fd.get("showInHomepage")==="on"});revalidatePath("/");revalidatePath("/admin/categories");redirect("/admin/categories");}
export async function updateOrderStatusAction(fd){const user=await requireRole(["admin","manager","staff"]);await connectDB();const id=text(fd,"orderId"),status=text(fd,"status");const allowed=["pending","confirmed","processing","shipped","delivered","cancelled"];if(!mongoose.isValidObjectId(id)||!allowed.includes(status))throw new Error("Invalid order update.");const session=await mongoose.startSession();try{await session.withTransaction(async()=>{const order=await Order.findById(id).session(session);if(!order)throw new Error("Order not found.");const transitions={pending:["confirmed","cancelled"],confirmed:["processing","cancelled"],processing:["shipped","cancelled"],shipped:["delivered"],delivered:[],cancelled:[]};if(order.status!==status&&!transitions[order.status]?.includes(status))throw new Error(`Cannot change order from ${order.status} to ${status}.`);if(order.status===status)return;if(status==="cancelled"){for(const item of order.items){await Product.updateOne({_id:item.product},{$inc:{"stock.quantity":item.quantity}},{session});}}order.status=status;if(status==="delivered"&&order.paymentMethod==="cod")order.paymentStatus="paid";order.statusHistory.push({status,note:text(fd,"note"),changedBy:user._id});await order.save({session});});}finally{await session.endSession();}revalidatePath("/admin/orders");revalidatePath("/admin/inventory");}
export async function moderateReviewAction(fd){await requireRole(["admin","manager"]);await connectDB();const id=text(fd,"reviewId"),status=text(fd,"status");if(!mongoose.isValidObjectId(id)||!["approved","rejected"].includes(status))throw new Error("Invalid review action.");await Review.findByIdAndUpdate(id,{status});revalidatePath("/admin/reviews");}
export async function createCouponAction(fd) {
  await requireRole(["admin", "manager"]);
  await connectDB();
  const code = text(fd, "code").toUpperCase();
  const type = text(fd, "type");
  const value = number(fd, "value");
  const minOrder = text(fd, "minOrder") ? number(fd, "minOrder") : 0;
  const maxDiscount = text(fd, "maxDiscount") ? number(fd, "maxDiscount") : null;
  const usageLimit = text(fd, "usageLimit") ? number(fd, "usageLimit") : null;

  if (
    !/^[A-Z0-9_-]{3,30}$/.test(code) ||
    !["percentage", "fixed"].includes(type) ||
    !Number.isFinite(value) || value <= 0 || (type === "percentage" && value > 100) ||
    !Number.isFinite(minOrder) || minOrder < 0 ||
    (maxDiscount !== null && (!Number.isFinite(maxDiscount) || maxDiscount <= 0)) ||
    (usageLimit !== null && (!Number.isInteger(usageLimit) || usageLimit < 1))
  ) {
    throw new Error("Enter valid coupon value, minimum order, discount cap and usage limit.");
  }

  try {
    await Coupon.create({ code, type, value, minOrder, maxDiscount, usageLimit, isActive: fd.get("isActive") === "on" });
  } catch (error) {
    if (error.code === 11000) throw new Error("A coupon with this code already exists.");
    throw error;
  }

  revalidatePath("/admin/marketing");
  redirect("/admin/marketing");
}
export async function updateCustomerStatusAction(fd){await requireRole(["admin"]);await connectDB();const id=text(fd,"userId"),status=text(fd,"status");if(!mongoose.isValidObjectId(id)||!["active","blocked"].includes(status))throw new Error("Invalid customer update.");await User.findOneAndUpdate({_id:id,role:"user"},{status});revalidatePath("/admin/customers");}

export async function archiveProductAction(fd){await requireRole(["admin","manager"]);await connectDB();const id=text(fd,"productId");if(!mongoose.isValidObjectId(id))throw new Error("Invalid product.");await Product.findByIdAndUpdate(id,{status:"archived"});revalidatePath("/admin/products");revalidatePath("/products");}

export async function createStorePageAction(fd){await requireRole(["admin","manager"]);await connectDB();const title=text(fd,"title"),slug=slugify(text(fd,"slug")||title),content=text(fd,"content");if(title.length<2||!slug)throw new Error("Invalid page details.");await StorePage.create({title,slug,status:text(fd,"status")==="published"?"published":"draft",blocks:content?[{type:"paragraph",content}]:[]});revalidatePath(`/pages/${slug}`);revalidatePath("/admin/storefront/pages");redirect("/admin/storefront/pages");}
export async function createNavigationItemAction(fd){await requireRole(["admin","manager"]);await connectDB();const label=text(fd,"label"),href=text(fd,"href");if(!label||!href||!((href.startsWith("/")&&!href.startsWith("//")&&!href.includes("\\"))||/^https:\/\//i.test(href)))throw new Error("Use an internal path or HTTPS URL.");await NavigationItem.create({label,href,sortOrder:Math.max(0,number(fd,"sortOrder")||0),isActive:fd.get("isActive")==="on",openInNewTab:fd.get("openInNewTab")==="on"});revalidatePath("/");revalidatePath("/admin/storefront/navigation");redirect("/admin/storefront/navigation");}
export async function deleteNavigationItemAction(fd){await requireRole(["admin","manager"]);await connectDB();const id=text(fd,"itemId");if(!mongoose.isValidObjectId(id))throw new Error("Invalid navigation item.");await NavigationItem.findByIdAndDelete(id);revalidatePath("/");revalidatePath("/admin/storefront/navigation");}
export async function createMediaAssetAction(fd){await requireRole(["admin","manager"]);await connectDB();const url=text(fd,"url");let parsed;try{parsed=new URL(url)}catch{throw new Error("Enter a valid image URL.");}if(parsed.protocol!=="https:"||!["res.cloudinary.com","images.unsplash.com"].includes(parsed.hostname))throw new Error("Use an HTTPS Cloudinary or Unsplash image URL.");await MediaAsset.create({url,name:text(fd,"name"),alt:text(fd,"alt")});revalidatePath("/admin/storefront/media");redirect("/admin/storefront/media");}
export async function deleteMediaAssetAction(fd){await requireRole(["admin","manager"]);await connectDB();const id=text(fd,"assetId");if(!mongoose.isValidObjectId(id))throw new Error("Invalid media asset.");await MediaAsset.findByIdAndDelete(id);revalidatePath("/admin/storefront/media");}

export async function updateProductAction(fd) {
  const user = await requireRole(["admin", "manager"]);
  await connectDB();

  const id = text(fd, "productId");
  const name = text(fd, "name");
  const category = text(fd, "category");
  const price = number(fd, "price");
  const stock = number(fd, "stock");
  const compareAtPrice = text(fd, "compareAtPrice") ? number(fd, "compareAtPrice") : null;
  const slug = slugify(text(fd, "slug") || name);
  const lowStockThreshold = text(fd, "lowStockThreshold") ? number(fd, "lowStockThreshold") : 5;

  if (
    !mongoose.isValidObjectId(id) || name.length < 2 || !slug ||
    !mongoose.isValidObjectId(category) || !Number.isFinite(price) || price < 0 ||
    (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice <= price)) ||
    !Number.isInteger(stock) || stock < 0 ||
    !Number.isInteger(lowStockThreshold) || lowStockThreshold < 0
  ) {
    throw new Error("Check the product name, category, price and stock values.");
  }

  if (!(await Category.exists({ _id: category, isActive: true }))) {
    throw new Error("Select an active product category.");
  }

  const imageUrls = text(fd, "images").split("\n").map((url) => url.trim()).filter(Boolean);
  if (imageUrls.length > 12) throw new Error("A product can have a maximum of 12 images.");
  for (const url of imageUrls) {
    let parsed;
    try { parsed = new URL(url); } catch { throw new Error("Invalid product image URL."); }
    if (parsed.protocol !== "https:" || !["res.cloudinary.com", "images.unsplash.com"].includes(parsed.hostname)) {
      throw new Error("Use HTTPS Cloudinary or Unsplash image URLs.");
    }
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const product = await Product.findById(id).session(session);
      if (!product) throw new Error("Product not found.");

      const previousQuantity = product.stock?.quantity || 0;
      product.name = name;
      product.slug = slug;
      product.category = category;
      product.price = price;
      product.compareAtPrice = compareAtPrice;
      product.shortDescription = text(fd, "shortDescription");
      product.description = text(fd, "description");
      product.images = imageUrls.map((url, index) => ({ url, isPrimary: index === 0 }));
      product.stock = { quantity: stock, lowStockThreshold };
      product.status = ["active", "archived"].includes(text(fd, "status")) ? text(fd, "status") : "draft";
      product.isFeatured = fd.get("isFeatured") === "on";
      product.isBestSeller = fd.get("isBestSeller") === "on";
      product.isNewArrival = fd.get("isNewArrival") === "on";
      await product.save({ session });

      if (previousQuantity !== stock) {
        await InventoryLog.create([{
          product: product._id,
          changedBy: user._id,
          delta: stock - previousQuantity,
          previousQuantity,
          newQuantity: stock,
          reason: "Stock updated from product editor",
        }], { session });
      }
    });
  } catch (error) {
    if (error.code === 11000) throw new Error("This product slug is already in use.");
    throw error;
  } finally {
    await session.endSession();
  }

  revalidatePath("/admin/products");
  revalidatePath("/admin/inventory");
  revalidatePath("/products");
  revalidatePath("/");
  redirect("/admin/products");
}
export async function updateCategoryStatusAction(fd){await requireRole(["admin","manager"]);await connectDB();const id=text(fd,"categoryId"),status=text(fd,"status");if(!mongoose.isValidObjectId(id)||!["active","inactive"].includes(status))throw new Error("Invalid category update.");await Category.findByIdAndUpdate(id,{isActive:status==="active"});revalidatePath("/");revalidatePath("/admin/categories");}

export async function adjustInventoryAction(fd){const user=await requireRole(["admin","manager"]);await connectDB();const id=text(fd,"productId"),delta=number(fd,"delta"),reason=text(fd,"reason");if(!mongoose.isValidObjectId(id)||!Number.isInteger(delta)||delta===0||Math.abs(delta)>100000)throw new Error("Enter a valid non-zero stock adjustment.");const session=await mongoose.startSession();try{await session.withTransaction(async()=>{const filter={_id:id};if(delta<0)filter["stock.quantity"]={$gte:Math.abs(delta)};const updated=await Product.findOneAndUpdate(filter,{$inc:{"stock.quantity":delta}},{returnDocument: "after",runValidators:true,session}).select("stock.quantity");if(!updated)throw new Error("Product not found or stock cannot become negative.");await InventoryLog.create([{product:id,changedBy:user._id,delta,previousQuantity:updated.stock.quantity-delta,newQuantity:updated.stock.quantity,reason:reason||"Manual stock adjustment"}],{session});});}finally{await session.endSession();}revalidatePath("/admin/inventory");revalidatePath("/admin/products");}
