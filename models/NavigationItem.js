import mongoose from "mongoose";

const navigationItemSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 60,
    },
    href: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    openInNewTab: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true, collection: "navigationitems" }
);

navigationItemSchema.index({ isActive: 1, sortOrder: 1 });

const NavigationItem =
  mongoose.models.NavigationItem ||
  mongoose.model("NavigationItem", navigationItemSchema);

export default NavigationItem;
