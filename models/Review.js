import mongoose from "mongoose";
const reviewSchema = new mongoose.Schema({ product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true }, user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, rating: { type: Number, min: 1, max: 5, required: true }, title: { type: String, trim: true, maxlength: 100, default: "" }, comment: { type: String, trim: true, maxlength: 1500, required: true }, status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true } }, { timestamps: true });
reviewSchema.index({ product: 1, user: 1 }, { unique: true });
const Review = mongoose.models.Review || mongoose.model("Review", reviewSchema);
export default Review;
