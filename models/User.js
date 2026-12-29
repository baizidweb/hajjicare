import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, maxlength: 30, default: "Home" },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    phone: { type: String, required: true, trim: true, maxlength: 20, match: /^(?:\+?88)?01[3-9]\d{8}$/ },
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: "", validate: { validator: (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), message: "Enter a valid email address." } },
    division: { type: String, required: true, trim: true, maxlength: 80 },
    district: { type: String, required: true, trim: true, maxlength: 80 },
    area: { type: String, required: true, trim: true, maxlength: 100 },
    address: { type: String, required: true, trim: true, minlength: 5, maxlength: 500 },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    password: { type: String, select: false },
    phone: { type: String, trim: true, default: null, match: /^(?:\+?88)?01[3-9]\d{8}$/ },
    addresses: { type: [addressSchema], default: [] },
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    googleId: { type: String, unique: true, sparse: true, select: false },
    emailVerified: { type: Boolean, default: false },
    authProviders: {
      type: [String],
      enum: ["password", "google"],
      default: ["password"],
    },
    sessionVersion: { type: Number, default: 0, select: false },
    role: { type: String, enum: ["user", "staff", "manager", "admin", "delivery"], default: "user", index: true },
    status: { type: String, enum: ["active", "blocked"], default: "active", index: true },
  },
  { timestamps: true, versionKey: false },
);

userSchema.index({ wishlist: 1 });

const User = mongoose.models.User || mongoose.model("User", userSchema);
export default User;
