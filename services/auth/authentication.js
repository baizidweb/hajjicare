import "server-only";

import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import connectDB from "@/lib/db";
import User from "@/models/User";
import AuthRateLimit from "@/models/AuthRateLimit";

const scrypt = promisify(scryptCallback);
const PASSWORD_KEY_LENGTH = 64;

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = await scrypt(password, salt, PASSWORD_KEY_LENGTH, {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
  });

  return `scrypt$${salt}$${Buffer.from(key).toString("hex")}`;
}

export async function verifyPassword(password, storedHash) {
  if (typeof storedHash !== "string") return false;

  const [algorithm, salt, savedKey] = storedHash.split("$");
  if (algorithm !== "scrypt" || !salt || !savedKey) return false;

  try {
    const key = await scrypt(password, salt, PASSWORD_KEY_LENGTH, {
      N: 16384,
      r: 8,
      p: 1,
      maxmem: 64 * 1024 * 1024,
    });
    const savedBuffer = Buffer.from(savedKey, "hex");
    const currentBuffer = Buffer.from(key);

    return savedBuffer.length === currentBuffer.length && timingSafeEqual(savedBuffer, currentBuffer);
  } catch {
    return false;
  }
}

export async function findUserByEmail(email, { includePassword = false, includeGoogleId = false } = {}) {
  await connectDB();
  const normalizedEmail = String(email ?? "").trim().toLowerCase();
  if (!normalizedEmail) return null;

  const query = User.findOne({ email: normalizedEmail }).select("+sessionVersion");
  if (includePassword) query.select("+password");
  if (includeGoogleId) query.select("+googleId");
  return query;
}

export async function createPasswordUser({ name, email, password }) {
  await connectDB();
  const passwordHash = await hashPassword(password);

  return User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: passwordHash,
    authProviders: ["password"],
    emailVerified: false,
    role: "user",
  });
}

export async function consumeAuthAttempt(email, ipAddress) {
  await connectDB();

  const window = Math.floor(Date.now() / (15 * 60 * 1000));
  const expiresAt = new Date((window + 1) * 15 * 60 * 1000);
  const key = createHash("sha256")
    .update(`${String(email).toLowerCase()}: ${ipAddress || "unknown"}`)
    .digest("hex");

  const filter = { key, window };
  const update = {
    $inc: { count: 1 },
    $setOnInsert: { expiresAt },
  };

  let attempt;
  try {
    attempt = await AuthRateLimit.findOneAndUpdate(filter, update, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });
  } catch (error) {
    // Concurrent first attempts can race to create the same unique key.
    if (error?.code !== 11000) throw error;

    attempt = await AuthRateLimit.findOneAndUpdate(filter, update, {
      new: true,
      upsert: false,
    });
  }

  if (!attempt) throw new Error("Unable to record authentication attempt.");
  return attempt.count <= 10;
}

export async function findUserById(userId) {
  await connectDB();
  return User.findById(userId).select("-password -googleId -sessionVersion").lean();
}
