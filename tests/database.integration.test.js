import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";

import User from "../models/User.js";
import RateLimit from "../models/RateLimit.js";
import { connectDB } from "../lib/mongodb.js";
import { consumeRateLimit } from "../services/rateLimitService.js";
import { findOrCreateGoogleUser } from "../services/authService.js";

const testEmails = [];

test.before(async () => {
  if (!process.env.MONGODB_URI) return;

  process.env.SESSION_SECRET ||= "test-session-secret-value-with-more-than-32-characters";
  await connectDB();
  await Promise.all([User.init(), RateLimit.init()]);
});

test.after(async () => {
  if (process.env.MONGODB_URI && testEmails.length) {
    await User.deleteMany({ email: { $in: testEmails } });
  }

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

test(
  "Google sign-in links a verified email without changing account identity",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const email = "google-link-" + randomUUID() + "@example.test";
    const googleId = "google-" + randomUUID();
    testEmails.push(email);

    await User.create({
      name: "Existing Customer",
      email,
      authProviders: ["password"],
      role: "user",
      status: "active",
    });

    const result = await findOrCreateGoogleUser({
      googleId,
      email,
      name: "Google Customer",
    });

    const storedUser = await User.findOne({ email }).select("+googleId");

    assert.equal(String(result._id), String(storedUser._id));
    assert.equal(storedUser.googleId, googleId);
    assert.equal(storedUser.emailVerified, true);
    assert.deepEqual([...storedUser.authProviders].sort(), ["google", "password"]);
  }
);

test(
  "Google sign-in cannot overwrite a different linked Google identity",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const email = "google-conflict-" + randomUUID() + "@example.test";
    const originalGoogleId = "google-original-" + randomUUID();
    testEmails.push(email);

    await User.create({
      name: "Linked Customer",
      email,
      googleId: originalGoogleId,
      emailVerified: true,
      authProviders: ["google"],
      role: "user",
      status: "active",
    });

    await assert.rejects(
      findOrCreateGoogleUser({
        googleId: "google-other-" + randomUUID(),
        email,
        name: "Different Google User",
      }),
      /GOOGLE_ACCOUNT_CONFLICT/
    );

    const storedUser = await User.findOne({ email }).select("+googleId");
    assert.equal(storedUser.googleId, originalGoogleId);
  }
);

test(
  "concurrent Google account creation cannot replace the winning identity",
  { skip: !process.env.MONGODB_URI },
  async () => {
    const email = "google-race-" + randomUUID() + "@example.test";
    testEmails.push(email);

    const attempts = await Promise.allSettled([
      findOrCreateGoogleUser({
        googleId: "google-race-a-" + randomUUID(),
        email,
        name: "Customer A",
      }),
      findOrCreateGoogleUser({
        googleId: "google-race-b-" + randomUUID(),
        email,
        name: "Customer B",
      }),
    ]);

    assert.equal(
      attempts.filter((attempt) => attempt.status === "fulfilled").length,
      1
    );
    assert.equal(
      attempts.filter((attempt) => attempt.status === "rejected").length,
      1
    );

    const storedUser = await User.findOne({ email }).select("+googleId");
    assert.ok(storedUser.googleId);
  }
);
