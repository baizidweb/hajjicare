import mongoose from "mongoose";

const inventoryTransactionSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    type: { type: String, enum: ["reserve", "release", "deduct", "restock", "adjustment", "return"], required: true },
    quantity: { type: Number, required: true, min: 1 },
    stockBefore: { type: Number, required: true, min: 0 },
    stockAfter: { type: Number, required: true, min: 0 },
    reservedBefore: { type: Number, required: true, min: 0, default: 0 },
    reservedAfter: { type: Number, required: true, min: 0, default: 0 },
    referenceType: { type: String, enum: ["order", "manual"], default: "manual" },
    referenceId: { type: mongoose.Schema.Types.ObjectId, default: null, index: true },
    orderNumber: { type: String, default: "" },
    note: { type: String, default: "", maxlength: 300 },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true, versionKey: false },
);

inventoryTransactionSchema.index({ product: 1, createdAt: -1 });
inventoryTransactionSchema.index({ type: 1, createdAt: -1 });

export default mongoose.models.InventoryTransaction || mongoose.model("InventoryTransaction", inventoryTransactionSchema);
