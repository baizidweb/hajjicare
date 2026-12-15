import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";

import { consumeRateLimit } from "../services/rateLimitService.js";

test.after(async () => {
  await mongoose.disconnect();
});

test(
  "rate limiter counts concurrent requests atomically",
  { skip: !process.env.MONGODB_URI },
  async () => {
    process.env.SESSION_SECRET ||= "test-session-secret-value-with-more-than-32-characters";

    const identifier = "rate-limit-test-" + randomUUID();
    const attempts = await Promise.all(
      Array.from({ length: 12 }, () =>
        consumeRateLimit({
          scope: "test:concurrency",
          identifier,
          limit: 5,
          windowMs: 60_000,
        })
      )
    );

    assert.equal(attempts.filter((attempt) => attempt.allowed).length, 5);
    assert.equal(attempts.filter((attempt) => !attempt.allowed).length, 7);
  }
);
