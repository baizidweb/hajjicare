import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    password: { type: String, select: false },
    phone: { type: String, trim: true, default: null },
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

const User = mongoose.models.User || mongoose.model("User", userSchema);
export default User;
