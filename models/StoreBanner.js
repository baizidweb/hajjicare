import mongoose from "mongoose";

const storeBannerSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, maxlength: 120, default: "" },
    placement: {
      type: String,
      enum: ["hero", "offer", "section"],
      required: true,
      index: true,
    },
    image: { type: String, required: true, trim: true },
    mobileImage: { type: String, trim: true, default: "" },
    alt: { type: String, trim: true, maxlength: 160, default: "" },
    href: { type: String, trim: true, maxlength: 500, default: "" },
    isActive: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, min: 0, max: 9999, default: 0 },
  },
  { timestamps: true, versionKey: false },
);

storeBannerSchema.index({ placement:  1, isActive: 1, sortOrder: 1 });

export default mongoose.models.StoreBanner ||
  mongoose.model("StoreBanner", storeBannerSchema);
