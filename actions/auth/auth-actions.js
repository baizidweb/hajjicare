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
    value.startsWith("//") ||
    value.includes("\\")
  ) {
    return "/account";
  }

  try {
    const target = new URL(value, "https://hajjicare.local");
    if (target.origin !== "https://hajjicare.local") return "/account";
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return "/account";
  }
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

async function checkAuthRateLimit(email) {
  try {
    return await consumeAuthAttempt(email, await getRequestIp());
  } catch (error) {
    console.error("[Auth] Rate-limit check failed:", error);
    return null;
  }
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

  const allowed = await checkAuthRateLimit(email);
  if (allowed === null) {
    return {
      success: false,
      message: "Sign-up is temporarily unavailable. Please try again shortly.",
      values: { name, email },
    };
  }
  if (!allowed) {
    return {
      success: false,
      message: "Too many attempts. Please try again in 15 minutes.",
      values: { name, email },
    };
  }

  let user;
  try {
    user = await createPasswordUser({ name, email, password });
  } catch (error) {
    if (error?.code === 11000) {
      return {
        success: false,
        errors: { email: "An account with this email already exists." },
        values: { name, email },
      };
    }

    console.error("[Auth] Registration failed:", error);
    return {
      success: false,
      message: "We couldn't create your account. Please try again.",
      values: { name, email },
    };
  }

  try {
    await startSession(user);
  } catch (error) {
    console.error("[Auth] Registration session creation failed:", error);
    return {
      success: false,
      message: "Your account was created, but sign-in couldn't be started. Please sign in.",
      values: { name, email },
    };
  }

  redirect("/account");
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

  const allowed = await checkAuthRateLimit(email);
  if (allowed === null) {
    return {
      success: false,
      message: "Sign-in is temporarily unavailable. Please try again shortly.",
      values: { email },
    };
  }
  if (!allowed) {
    return {
      success: false,
      message: "Too many attempts. Please try again in 15 minutes.",
      values: { email },
    };
  }

  let user;
  try {
    user = await findUserByEmail(email, { includePassword: true });
    const validPassword = await verifyPassword(password, user?.password);

    if (!user || !validPassword || user.status !== "active") {
      return {
        success: false,
        message: "Email or password is incorrect.",
        values: { email },
      };
    }

    await startSession(user);
  } catch (error) {
    console.error("[Auth] Login failed:", error);
    return {
      success: false,
      message: "We couldn't sign you in right now. Please try again.",
      values: { email },
    };
  }

  redirect(getSafeRedirect(String(formData.get("redirect") || "")));
}

export async function logoutAction() {
  const cookieStore = await cookies();
  const payload = verifySessionToken(
    cookieStore.get(SESSION_COOKIE_NAME)?.value,
  );

  try {
    if (payload) {
      await connectDB();

      const sessionFilter =
        payload.sv === 0
          ? {
              _id: payload.sub,
              $or: [
                { sessionVersion: 0 },
                { sessionVersion: { $exists: false } },
              ],
            }
          : { _id: payload.sub, sessionVersion: payload.sv };

      await User.updateOne(sessionFilter, { $inc: { sessionVersion: 1 } });
    }
  } catch (error) {
    // Always clear the browser cookie, even when database revocation is unavailable.
    console.error("[Auth] Session revocation failed during logout:", error);
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
  redirect("/login");
}
