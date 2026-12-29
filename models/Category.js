import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, minlength: 1, maxlength: 120 },
    description: { type: String, default: "", maxlength: 500 },
    image: { type: String, default: "", maxlength: 2048, validate: { validator: (value) => { if (!value) return true; try { return ["http:", "https:"].includes(new URL(value).protocol); } catch { return false; } }, message: "Category image must be an HTTP(S) URL." } },
    seoTitle: { type: String, default: "", trim: true, maxlength: 70 },
    seoDescription: { type: String, default: "", trim: true, maxlength: 160 },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null, index: true },
    isActive: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0, min: 0, max: 9999, validate: Number.isInteger },
    deletedAt: { type: Date, default: null, index: true },
    deletedFromActive: { type: Boolean, default: null },
    restoredAt: { type: Date, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    restoredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true, versionKey: false },
);

categorySchema.index({ isActive: 1, sortOrder: 1, deletedAt: 1 });
categorySchema.index({ parent: 1, isActive: 1, deletedAt: 1 });

export default mongoose.models.Category || mongoose.model("Category", categorySchema);
