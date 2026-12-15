import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config({ path: ".env.local" });

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is required.");

await mongoose.connect(uri, { autoIndex: false });

try {
  const rateLimits = mongoose.connection.collection("ratelimits");

  await rateLimits.createIndex(
    { key: 1, windowStart: 1 },
    { unique: true, name: "rate_limit_bucket_unique" }
  );

  await rateLimits.createIndex(
    { expiresAt: 1 },
    { expireAfterSeconds: 0, name: "rate_limit_ttl" }
  );

  console.log("Rate-limit indexes are ready.");
} finally {
  await mongoose.disconnect();
}
