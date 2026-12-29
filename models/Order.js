import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true, maxlength: 160 },
    sku: { type: String, default: "", maxlength: 64 },
    image: { type: String, default: "", maxlength: 2048 },
    quantity: { type: Number, required: true, min: 1, max: 99, validate: Number.isInteger },
    unitPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const addressSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    phone: { type: String, required: true, trim: true, maxlength: 20, match: /^(?:\+?88)?01[3-9]\d{8}$/ },
    email: { type: String, default: "", trim: true, lowercase: true, maxlength: 254, validate: { validator: (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), message: "Enter a valid email address." } },
    division: { type: String, required: true, trim: true, maxlength: 80 },
    district: { type: String, required: true, trim: true, maxlength: 80 },
    area: { type: String, required: true, trim: true, maxlength: 100 },
    address: { type: String, required: true, trim: true, minlength: 5, maxlength: 500 },
  },
  { _id: false },
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"], required: true },
    note: { type: String, default: "", maxlength: 300 },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    checkoutToken: { type: String, default: null, maxlength: 80 },
    checkoutFingerprint: { type: String, default: null, maxlength: 64 },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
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
    statusHistory: { type: [statusHistorySchema], default: [] },
    status: {
      type: String,
      enum: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"],
      default: "pending",
      index: true,
    },
    paymentMethod: { type: String, enum: ["cod"], default: "cod" },
    paymentStatus: { type: String, enum: ["unpaid", "paid", "failed", "refunded"], default: "unpaid" },
    reservationStatus: { type: String, enum: ["none", "reserved", "released", "consumed"], default: "none", index: true },
    shippingAddress: { type: addressSchema, required: true },
    billingAddress: { type: addressSchema, default: null },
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
