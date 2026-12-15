import mongoose from "mongoose";

const rateLimitSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    windowStart: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
    count: { type: Number, required: true, default: 0 },
  },
  { versionKey: false }
);

// Concurrent requests share one counter through this unique compound index.
rateLimitSchema.index(
  { key: 1, windowStart: 1 },
  { unique: true, name: "rate_limit_bucket_unique" }
);

// MongoDB removes expired buckets automatically.
rateLimitSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0, name: "rate_limit_ttl" }
);

const RateLimit =
  mongoose.models.RateLimit ||
  mongoose.model("RateLimit", rateLimitSchema);

export default RateLimit;
