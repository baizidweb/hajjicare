import mongoose from "mongoose";

const productImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    alt: { type: String, trim: true, maxlength: 160, default: "" },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: false }
);

const productSpecSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    value: { type: String, required: true, trim: true, maxlength: 160 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 160,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
      maxlength: 180,
    },
    sku: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      unique: true,
      maxlength: 40,
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: 240,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    brand: { type: String, trim: true, maxlength: 80, default: "HajjiCare" },
    images: {
      type: [productImageSchema],
      validate: {
        validator: (images) => images.length <= 12,
        message: "A product can have a maximum of 12 images.",
      },
      default: [],
    },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0, default: null },
    currency: { type: String, enum: ["BDT"], default: "BDT" },
    stock: {
      quantity: { type: Number, min: 0, default: 0 },
      lowStockThreshold: { type: Number, min: 0, default: 5 },
    },
    status: {
      type: String,
      enum: ["draft", "active", "archived"],
      default: "draft",
      index: true,
    },
    isFeatured: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false, index: true },
    isNewArrival: { type: Boolean, default: false, index: true },
    tags: {
      type: [{ type: String, trim: true, lowercase: true, maxlength: 40 }],
      default: [],
    },
    specifications: { type: [productSpecSchema], default: [] },
    seo: {
      title: { type: String, trim: true, maxlength: 70, default: "" },
      description: { type: String, trim: true, maxlength: 160, default: "" },
    },
  },
  { timestamps: true }
);

productSchema.index({ status: 1, createdAt: -1 });
productSchema.index({ status: 1, isFeatured: 1, createdAt: -1 });
productSchema.index({ status: 1, isBestSeller: 1, createdAt: -1 });
productSchema.index({ category: 1, status: 1, price: 1 });
productSchema.index({ name: "text", shortDescription: "text", description: "text", tags: "text" });

const Product = mongoose.models.Product || mongoose.model("Product", productSchema);

export default Product;
