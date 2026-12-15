import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    image: {
      type: String,
      trim: true,
      default: "",
    },
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
      index: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    showInNavigation: {
      type: Boolean,
      default: true,
    },
    showInFooter: { type: Boolean, default: true },
    showInHomepage: {
      type: Boolean,
      default: false,
    },
    seo: {
      title: { type: String, trim: true, maxlength: 70, default: "" },
      description: { type: String, trim: true, maxlength: 160, default: "" },
    },
  },
  { timestamps: true }
);

categorySchema.index({ isActive: 1, sortOrder: 1, name: 1 });

const Category =
  mongoose.models.Category || mongoose.model("Category", categorySchema);

export default Category;
