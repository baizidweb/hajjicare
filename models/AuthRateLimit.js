import mongoose from "mongoose";

const authRateLimitSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    window: { type: Number, required: true },
    count: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false },
);

authRateLimitSchema.index({ key: 1, window: 1 }, { unique: true });
authRateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const AuthRateLimit =
  mongoose.models.AuthRateLimit ||
  mongoose.model("AuthRateLimit", authRateLimitSchema);

export default AuthRateLimit;
