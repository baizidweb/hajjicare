"use server";

import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import connectDB from "@/lib/db";
import User from "@/models/User";
import {
  consumeAuthAttempt,
  createPasswordUser,
  findUserByEmail,
  verifyPassword,
} from "@/services/auth/authentication";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
  verifySessionToken,
} from "@/lib/auth/session-token";

function getSafeRedirect(value) {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//")
  ) {
    return "/account/profile";
  }
  return value;
}

async function getRequestIp() {
  const headerStore = await headers();
  return (
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerStore.get("x-real-ip") ||
    "unknown"
  );
}

async function startSession(user) {
  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE_NAME,
    createSessionToken(user),
    sessionCookieOptions(),
  );
}

export async function registerAction(_previousState, formData) {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");

  const errors = {};
  if (name.length < 2 || name.length > 80)
    errors.name = "Enter your name (2–80 characters).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    errors.email = "Enter a valid email address.";
  if (password.length < 10 || password.length > 128)
    errors.password = "Password must be 10–128 characters.";
  if (password !== confirmPassword)
    errors.confirmPassword = "Passwords do not match.";

  if (Object.keys(errors).length) {
    return { success: false, errors, values: { name, email } };
  }

  if (!(await consumeAuthAttempt(email, await getRequestIp()))) {
    return {
      success: false,
      message: "Too many attempts. Please try again in 15 minutes.",
      values: { name, email },
    };
  }

  try {
    const user = await createPasswordUser({ name, email, password });
    await startSession(user);
  } catch (error) {
    if (error?.code === 11000) {
      return {
        success: false,
        errors: { email: "An account with this email already exists." },
        values: { name, email },
      };
    }
    throw error;
  }

  redirect("/account/profile");
}

export async function loginAction(_previousState, formData) {
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") || "");
  const errors = {};

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    errors.email = "Enter a valid email address.";
  if (!password || password.length > 128)
    errors.password = "Enter your password.";

  if (Object.keys(errors).length) {
    return { success: false, errors, values: { email } };
  }

  if (!(await consumeAuthAttempt(email, await getRequestIp()))) {
    return {
      success: false,
      message: "Too many attempts. Please try again in 15 minutes.",
      values: { email },
    };
  }

  const user = await findUserByEmail(email, { includePassword: true });
  const validPassword = await verifyPassword(password, user?.password);

  if (!user || !validPassword || user.status !== "active") {
    return {
      success: false,
      message: "Email or password is incorrect.",
      values: { email },
    };
  }

  await startSession(user);
  redirect(getSafeRedirect(String(formData.get("redirect") || "")));
}

export async function logoutAction() {
  const cookieStore = await cookies();
  const payload = verifySessionToken(
    cookieStore.get(SESSION_COOKIE_NAME)?.value,
  );

  if (payload) {
    await connectDB();
    await User.updateOne(
      { _id: payload.sub, sessionVersion: payload.sv },
      { $inc: { sessionVersion: 1 } },
    );
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
  redirect("/login");
}
