"use server";

import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import connectDB from "@/lib/db";
import User from "@/models/User";
import AuthToken from "@/models/AuthToken";
import {
  consumeAuthAttempt,
  createPasswordUser,
  findUserByEmail,
  hashPassword,
  verifyPassword,
} from "@/services/auth/auth-service";
import {
  consumePasswordResetToken,
  createAndSendAuthToken,
  verifyEmailToken,
} from "@/services/auth/auth-token-service";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
  verifySessionToken,
} from "@/lib/auth/session-token";

function getSafeRedirect(value) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return "/account/profile";
  return value;
}

async function getRequestIp() {
  const headerStore = await headers();
  return headerStore.get("x-real-ip") || headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

async function startSession(user) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, createSessionToken(user), sessionCookieOptions());
}

export async function registerAction(_previousState, formData) {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");
  const errors = {};

  if (name.length < 2 || name.length > 80) errors.name = "Enter your name (2–80 characters).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) errors.email = "Enter a valid email address.";
  if (password.length < 10 || password.length > 128) errors.password = "Password must be 10–128 characters.";
  if (password !== confirmPassword) errors.confirmPassword = "Passwords do not match.";
  if (Object.keys(errors).length) return { success: false, errors, values: { name, email } };

  if (!(await consumeAuthAttempt(email, await getRequestIp()))) {
    return { success: false, message: "Too many attempts. Please try again in 15 minutes.", values: { name, email } };
  }

  try {
    const user = await createPasswordUser({ name, email, password });
    await createAndSendAuthToken(user, "email-verification");
  } catch (error) {
    if (error?.code === 11000) {
      return { success: false, errors: { email: "An account with this email already exists." }, values: { name, email } };
    }
    throw error;
  }

  redirect("/verify-email?sent=1");
}

export async function loginAction(_previousState, formData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const errors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) errors.email = "Enter a valid email address.";
  if (!password || password.length > 128) errors.password = "Enter your password.";
  if (Object.keys(errors).length) return { success: false, errors, values: { email } };

  if (!(await consumeAuthAttempt(email, await getRequestIp()))) {
    return { success: false, message: "Too many attempts. Please try again in 15 minutes.", values: { email } };
  }

  const user = await findUserByEmail(email, { includePassword: true });
  const validPassword = await verifyPassword(password, user?.password);
  if (!user || !validPassword || user.status !== "active") {
    return { success: false, message: "Email or password is incorrect.", values: { email } };
  }
  if (!user.emailVerified) {
    return { success: false, message: "Please verify your email before signing in.", values: { email }, showResend: true };
  }

  await startSession(user);
  redirect(getSafeRedirect(String(formData.get("redirect") || "")));
}

export async function resendVerificationAction(_previousState, formData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { success: false, message: "Enter a valid email address." };
  }
  if (!(await consumeAuthAttempt(email, await getRequestIp()))) {
    return { success: false, message: "Too many attempts. Please try again later." };
  }

  const user = await findUserByEmail(email);
  if (user && !user.emailVerified && user.status === "active") {
    await createAndSendAuthToken(user, "email-verification");
  }
  return { success: true, message: "If the account needs verification, a new email has been sent." };
}

export async function verifyEmailAction(_previousState, formData) {
  const token = String(formData.get("token") || "");
  if (await verifyEmailToken(token)) redirect("/login?verified=1");
  return { success: false, message: "This verification link is invalid or has expired. Request a new one." };
}

export async function requestPasswordResetAction(_previousState, formData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { success: false, message: "Enter a valid email address." };
  }
  if (!(await consumeAuthAttempt(email, await getRequestIp()))) {
    return { success: false, message: "Too many attempts. Please try again later." };
  }

  const user = await findUserByEmail(email);
  if (user && user.status === "active" && user.authProviders.includes("password")) {
    await createAndSendAuthToken(user, "password-reset");
  }
  return { success: true, message: "If an account exists for that email, a password reset link has been sent." };
}

export async function resetPasswordAction(_previousState, formData) {
  const token = String(formData.get("token") || "");
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");
  if (password.length < 10 || password.length > 128) return { success: false, message: "Password must be 10–128 characters." };
  if (password !== confirmPassword) return { success: false, message: "Passwords do not match." };

  const userId = await consumePasswordResetToken(token);
  if (!userId) return { success: false, message: "This reset link is invalid or has expired. Request another link." };

  const passwordHash = await hashPassword(password);
  await connectDB();
  const result = await User.updateOne(
    { _id: userId, status: "active" },
    { $set: { password: passwordHash, emailVerified: true }, $addToSet: { authProviders: "password" }, $inc: { sessionVersion: 1 } },
  );
  if (!result.matchedCount) return { success: false, message: "This account is unavailable. Contact support." };

  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  await AuthToken.deleteMany({ user: userId });
  redirect("/login?password_reset=1");
}

export async function logoutAction() {
  const cookieStore = await cookies();
  const payload = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (payload) {
    await connectDB();
    await User.updateOne({ _id: payload.sub, sessionVersion: payload.sv }, { $inc: { sessionVersion: 1 } });
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
  redirect("/login");
}
