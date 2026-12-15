import mongoose from "mongoose";
const couponSchema = new mongoose.Schema({ code: { type: String, required: true, unique: true, uppercase: true, trim: true }, type: { type: String, enum: ["percentage", "fixed"], required: true }, value: { type: Number, min: 0, required: true }, minOrder: { type: Number, min: 0, default: 0 }, maxDiscount: { type: Number, min: 0, default: null }, usageLimit: { type: Number, min: 1, default: null }, usedCount: { type: Number, min: 0, default: 0 }, startsAt: { type: Date, default: Date.now }, expiresAt: { type: Date, default: null }, isActive: { type: Boolean, default: true } }, { timestamps: true });
const Coupon = mongoose.models.Coupon || mongoose.model("Coupon", couponSchema);
export default Coupon;
