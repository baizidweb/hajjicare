import "server-only";

import { createHash, randomBytes } from "node:crypto";
import connectDB from "@/lib/db";
import AuthToken from "@/models/AuthToken";
import User from "@/models/User";
import { createAuthEmailHtml, sendAuthEmail } from "@/services/auth/email-service";

const TOKEN_EXPIRY = {
  "email-verification": 24 * 60 * 60 * 1000,
  "password-reset": 60 * 60 * 1000,
};

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

function getAppUrl() {
  const value = process.env.APP_URL;
  if (!value) throw new Error("APP_URL is required for authentication emails.");
  return value.replace(/\/$/, "");
}

export async function createAndSendAuthToken(user, purpose) {
  await connectDB();

  const rawToken = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + TOKEN_EXPIRY[purpose]);

  await AuthToken.deleteMany({ user: user._id, purpose });
  await AuthToken.create({
    user: user._id,
    tokenHash: hashToken(rawToken),
    purpose,
    expiresAt,
  });

  const path = purpose === "email-verification" ? "/verify-email" : "/reset-password";
  const actionUrl = `${getAppUrl()}${path}?token=${encodeURIComponent(rawToken)}`;
  const verification = purpose === "email-verification";
  const html = createAuthEmailHtml({
    title: verification ? "Verify your email address" : "Reset your password",
    message: verification
      ? "Please verify your email address to activate your HajjiCare account."
      : "We received a request to reset your HajjiCare password. Use the button below to choose a new password.",
    actionLabel: verification ? "Verify email" : "Reset password",
    actionUrl,
    expiry: verification ? "This link expires in 24 hours" : "This link expires in 1 hour",
  });

  await sendAuthEmail({
    to: user.email,
    subject: verification ? "Verify your HajjiCare email" : "Reset your HajjiCare password",
    html,
  });
}

export async function verifyEmailToken(rawToken) {
  if (typeof rawToken !== "string" || rawToken.length < 30 || rawToken.length > 200) return false;
  await connectDB();

  const token = await AuthToken.findOneAndDelete({
    tokenHash: hashToken(rawToken),
    purpose: "email-verification",
    expiresAt: { $gt: new Date() },
  });

  if (!token) return false;

  const result = await User.updateOne(
    { _id: token.user },
    { $set: { emailVerified: true } },
  );

  return result.modifiedCount === 1 || result.matchedCount === 1;
}

export async function consumePasswordResetToken(rawToken) {
  if (typeof rawToken !== "string" || rawToken.length < 30 || rawToken.length > 200) return null;
  await connectDB();

  const token = await AuthToken.findOneAndDelete({
    tokenHash: hashToken(rawToken),
    purpose: "password-reset",
    expiresAt: { $gt: new Date() },
  });

  return token?.user || null;
}
