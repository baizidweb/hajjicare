import mongoose from "mongoose";

const brandSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, minlength: 1, maxlength: 120 },
    description: { type: String, default: "", maxlength: 500 },
    logo: { type: String, default: "", maxlength: 2048, validate: { validator: (value) => { if (!value) return true; try { return ["http:", "https:"].includes(new URL(value).protocol); } catch { return false; } }, message: "Brand logo must be an HTTP(S) URL." } },
    banner: { type: String, default: "", maxlength: 2048, validate: { validator: (value) => { if (!value) return true; try { return ["http:", "https:"].includes(new URL(value).protocol); } catch { return false; } }, message: "Brand banner must be an HTTP(S) URL." } },
    seoTitle: { type: String, default: "", trim: true, maxlength: 70 },
    seoDescription: { type: String, default: "", trim: true, maxlength: 160 },
    isActive: { type: Boolean, default: true, index: true },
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

brandSchema.index({ isActive: 1, name: 1, deletedAt: 1 });

export default mongoose.models.Brand || mongoose.model("Brand", brandSchema);
