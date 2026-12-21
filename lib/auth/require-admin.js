import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import connectDB from "@/lib/db";
import User from "@/models/User";

function verifySessionToken(token) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters.");
  }

  const parts = String(token || "").split(".");
  if (parts.length !== 3) return null;

  try {
    const header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    if (header.alg !== "HS256" || !payload.sub || !payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }

    const expected = createHmac("sha256", secret).update(`${parts[0]}.${parts[1]}`).digest();
    const actual = Buffer.from(parts[2], "base64url");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;

    return payload;
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("hajjicare_session")?.value;
  const payload = verifySessionToken(token);

  if (!payload) {
    throw new Error("Your admin session is invalid or has expired. Please sign in again.");
  }

  await connectDB();
  const user = await User.findById(payload.sub).select("role status").lean();

  if (!user || user.status !== "active" || user.role !== "admin") {
    throw new Error("You do not have permission to manage store categories.");
  }

  return user;
}
