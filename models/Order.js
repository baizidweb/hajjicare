import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    sku: { type: String, default: "" },
    image: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    checkoutToken: { type: String, default: null, maxlength: 80 },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    customerDetails: {
      name: { type: String, default: "", trim: true, maxlength: 80 },
      phone: { type: String, default: "", trim: true, maxlength: 20 },
      email: { type: String, default: "", trim: true, lowercase: true, maxlength: 254 },
    },
    items: { type: [orderItemSchema], required: true, validate: (items) => items.length > 0 },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"],
      default: "pending",
      index: true,
    },
    paymentMethod: { type: String, enum: ["cod"], default: "cod" },
    paymentStatus: { type: String, enum: ["unpaid", "paid", "failed", "refunded"], default: "unpaid" },
    reservationStatus: { type: String, enum: ["none", "reserved", "released", "consumed"], default: "none", index: true },
    shippingAddress: { type: mongoose.Schema.Types.Mixed, required: true },
    billingAddress: { type: mongoose.Schema.Types.Mixed, default: null },
    notes: { type: String, default: "", maxlength: 500 },
    cancelledAt: { type: Date, default: null },
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true, versionKey: false },
);

orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ checkoutToken: 1 }, { unique: true, partialFilterExpression: { checkoutToken: { $type: "string" } } });

export default mongoose.models.Order || mongoose.model("Order", orderSchema);
