import "server-only";

import { cookies } from "next/headers";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session-token";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);

  if (!payload) return null;

  await connectDB();

  return User.findOne({
    _id: payload.sub,
    status: "active",
    sessionVersion: payload.sv,
  })
    .select("name email role")
    .lean();
}
