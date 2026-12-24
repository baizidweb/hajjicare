import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 180,
    },
    description: { type: String, default: "", maxlength: 10000 },
    sku: {
      type: String,
      trim: true,
      uppercase: true,
      sparse: true,
      unique: true,
      maxlength: 64,
    },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0, default: null },
    stock: { type: Number, min: 0, default: 0 },
    reservedStock: { type: Number, min: 0, default: 0 },
    lowStockThreshold: { type: Number, min: 0, default: 5 },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      index: true,
    },
    brand: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Brand",
      default: null,
      index: true,
    },
    images: [
      {
        url: { type: String, required: true, maxlength: 2048 },
        alt: { type: String, default: "", maxlength: 160 },
      },
    ],
    tags: [{ type: String, trim: true, lowercase: true, maxlength: 40 }],
    specifications: [
      {
        name: { type: String, required: true, trim: true, maxlength: 80 },
        value: { type: String, required: true, trim: true, maxlength: 200 },
      },
    ],
    seoTitle: { type: String, trim: true, default: "", maxlength: 70 },
    seoDescription: { type: String, trim: true, default: "", maxlength: 160 },
    isBestSeller: { type: Boolean, default: false, index: true },
    isNewArrival: { type: Boolean, default: false, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    status: {
      type: String,
      enum: ["draft", "active", "archived"],
      default: "draft",
      index: true,
    },
    publishedAt: { type: Date, default: null },
    archivedAt: { type: Date, default: null },
    statusChangedAt: { type: Date, default: Date.now },
    deletedAt: { type: Date, default: null, index: true },
    deletedFromStatus: {
      type: String,
      enum: ["draft", "active", "archived", null],
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    archivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true, versionKey: false },
);

productSchema.index({ status: 1, createdAt: -1, deletedAt: 1 });
productSchema.index({ status: 1, category: 1, createdAt: -1, deletedAt: 1 });
productSchema.index({ status: 1, isFeatured: 1, createdAt: -1, deletedAt: 1 });
productSchema.index({
  status: 1,
  isBestSeller: 1,
  createdAt: -1,
  deletedAt: 1,
});
productSchema.index({ name: "text", description: "text", sku: "text" });

export default mongoose.models.Product ||
  mongoose.model("Product", productSchema);
