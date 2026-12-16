
"use server";

import { headers } from "next/headers";
import { getClientIp } from "@/lib/request-ip";
import { consumeRateLimit } from "@/services/rateLimitService";

import { redirect } from "next/navigation";

import {
  authenticateUser,
  registerUser,
} from "@/services/authService";

import {
  createSession,
  clearSession,
} from "@/lib/session";

import {
  validateLoginInput,
  validateRegisterInput,
} from "@/lib/validation/auth";

export async function loginAction(previousState, formData) {
  let rateLimit;

  try {
    const requestHeaders = await headers();
    rateLimit = await consumeRateLimit({
      scope: "auth:login",
      identifier: getClientIp(requestHeaders),
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
  } catch (error) {
    console.error("Login rate limit failed:", error.message);
    return {
      success: false,
      message: "Unable to sign in right now. Please try again.",
      errors: {},
    };
  }

  if (!rateLimit.allowed) {
    return {
      success: false,
      message: "Too many sign-in attempts. Please wait 15 minutes and try again.",
      errors: {},
    };
  }

  const input = {
    email: String(formData.get("email") || "")
      .trim()
      .toLowerCase(),
    password: String(formData.get("password") || ""),
  };

  const validation = validateLoginInput(input);

  if (!validation.isValid) {
    return {
      success: false,
      message: "Please check the form fields.",
      errors: validation.errors,
    };
  }

  let user;

  try {
    user = await authenticateUser(input);
  } catch (error) {
    console.error("Login failed:", error.message);

    return {
      success: false,
      message:
        error.message === "INVALID_CREDENTIALS"
          ? "Email or password is incorrect."
          : "Unable to sign in right now. Please try again.",
      errors: {},
    };
  }

  await createSession(user);

  if (user.role === "user") redirect("/account");
  if (["admin", "manager", "staff"].includes(user.role)) redirect("/admin");
  redirect("/unauthorized");
}

export async function registerAction(previousState, formData) {
  let rateLimit;

  try {
    const requestHeaders = await headers();
    rateLimit = await consumeRateLimit({
      scope: "auth:register",
      identifier: getClientIp(requestHeaders),
      limit: 5,
      windowMs: 60 * 60 * 1000,
    });
  } catch (error) {
    console.error("Registration rate limit failed:", error.message);
    return {
      success: false,
      message: "Unable to create your account right now.",
      errors: {},
    };
  }

  if (!rateLimit.allowed) {
    return {
      success: false,
      message: "Too many registration attempts. Please try again in an hour.",
      errors: {},
    };
  }

  const input = {
    name: String(formData.get("name") || "").trim(),
    email: String(formData.get("email") || "")
      .trim()
      .toLowerCase(),
    password: String(formData.get("password") || ""),
    confirmPassword: String(
      formData.get("confirmPassword") || ""
    ),
  };

  const validation = validateRegisterInput(input);

  if (!validation.isValid) {
    return {
      success: false,
      message: "Please correct the highlighted fields.",
      errors: validation.errors,
    };
  }

  let user;

  try {
    user = await registerUser(input);
  } catch (error) {
    console.error("Registration failed:", error.message);

    return {
      success: false,
      message:
        error.message === "EMAIL_EXISTS"
          ? "An account with this email already exists."
          : "Unable to create your account right now.",
      errors: {},
    };
  }

  await createSession(user);

  redirect("/account");
}

export async function logoutAction() {
  await clearSession();
  redirect("/login");
}
