import "server-only";

import { createHmac } from "node:crypto";

import { connectDB } from "../lib/mongodb.js";
import RateLimit from "../models/RateLimit.js";

function createRateLimitKey(scope, identifier) {
  const secret = process.env.RATE_LIMIT_SECRET || process.env.SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("RATE_LIMIT_SECRET or a valid SESSION_SECRET is required.");
  }

  return createHmac("sha256", secret)
    .update(scope + ":" + identifier)
    .digest("hex");
}

export async function consumeRateLimit({
  scope,
  identifier,
  limit,
  windowMs,
}) {
  if (
    !scope ||
    !identifier ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    !Number.isInteger(windowMs) ||
    windowMs < 1000
  ) {
    throw new Error("Invalid rate limit configuration.");
  }

  await connectDB();

  const now = Date.now();
  const windowStartMs = Math.floor(now / windowMs) * windowMs;
  const windowStart = new Date(windowStartMs);
  const expiresAt = new Date(windowStartMs + windowMs + 60_000);
  const key = createRateLimitKey(scope, identifier);
  const filter = { key, windowStart };

  let bucket;

  try {
    bucket = await RateLimit.findOneAndUpdate(
      filter,
      {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt },
      },
      {
        upsert: true,
        new: true,
        projection: { count: 1 },
      }
    ).lean();
  } catch (error) {
    // Concurrent first requests can race to create the same unique bucket.
    if (error.code !== 11000) throw error;

    bucket = await RateLimit.findOneAndUpdate(
      filter,
      { $inc: { count: 1 } },
      { new: true, projection: { count: 1 } }
    ).lean();
  }

  const resetAt = new Date(windowStartMs + windowMs);

  return {
    allowed: bucket.count <= limit,
    remaining: Math.max(0, limit - bucket.count),
    resetAt,
  };
}
