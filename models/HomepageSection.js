import mongoose from "mongoose";

const homepageSectionSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, maxlength: 100, default: "" },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      unique: true,
    },
    productLimit: { type: Number, min: 4, max: 12, default: 8 },
    sortOrder: { type: Number, min: 0, max: 9999, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, versionKey: false },
);

homepageSectionSchema.index({ isActive: 1, sortOrder: 1 });

export default mongoose.models.HomepageSection ||
  mongoose.model("HomepageSection", homepageSectionSchema);
