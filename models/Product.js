import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: "" },
    sku: { type: String, trim: true, uppercase: true, sparse: true, unique: true },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0, default: null },
    stock: { type: Number, min: 0, default: 0 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", index: true },
    brand: { type: mongoose.Schema.Types.ObjectId, ref: "Brand", default: null, index: true },
    images: [{ url: { type: String, required: true }, alt: { type: String, default: "" } }],
    status: { type: String, enum: ["draft", "active", "archived"], default: "draft", index: true },
    isFeatured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true, versionKey: false },
);

productSchema.index({ status: 1, createdAt: -1 });
productSchema.index({ name: "text", description: "text", sku: "text" });

export default mongoose.models.Product || mongoose.model("Product", productSchema);
