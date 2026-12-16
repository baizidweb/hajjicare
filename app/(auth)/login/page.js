"use client";

import Link from "next/link";
import { useActionState, useSyncExternalStore } from "react";

import { loginAction } from "@/app/actions/authActions";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";

const initialState = {
  success: false,
  message: "",
  errors: {},
};

const googleErrorMessages = {
  google_not_configured: "Google login is not configured yet.",
  google_cancelled: "Google sign-in was cancelled.",
  google_invalid_state: "Invalid authentication request. Please try again.",
  google_token_failed: "Google authentication failed. Please try again.",
  google_token_invalid: "Unable to verify your Google account.",
  google_email_unverified: "Your Google email could not be verified.",
  account_blocked: "Your account has been blocked. Please contact support.",
  google_account_conflict:
    "This Google account cannot be linked to your account.",
  google_login_failed: "Unable to sign in with Google. Please try again.",
};

function subscribeToLocation(callback) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function getLocationSearch() {
  return window.location.search;
}

function getServerLocationSearch() {
  return "";
}

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState
  );
  const search = useSyncExternalStore(
    subscribeToLocation,
    getLocationSearch,
    getServerLocationSearch
  );
  const error = new URLSearchParams(search).get("error");
  const googleError = error
    ? googleErrorMessages[error] || googleErrorMessages.google_login_failed
    : "";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf8f2] px-4 py-12">
      <section className="w-full max-w-md rounded-lg border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <Link
          href="/"
          className="cursor-pointer text-sm font-semibold text-[var(--store-primary)]"
        >
          HajjiCare
        </Link>

        <h1 className="mt-5 text-2xl font-semibold text-neutral-900">
          Welcome back
        </h1>

        <p className="mt-2 text-sm text-neutral-500">
          Sign in to continue to your account.
        </p>

        <div className="mt-6">
          <GoogleAuthButton />
        </div>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-neutral-200" />
          <span className="text-xs font-medium uppercase text-neutral-400">
            Or continue with email
          </span>
          <div className="h-px flex-1 bg-neutral-200" />
        </div>

        <form action={formAction} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-medium text-neutral-700"
            >
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-3 text-sm text-neutral-900 shadow-none outline-none transition focus:border-[var(--store-primary)] focus:bg-white focus:shadow-sm focus:ring-2 focus:ring-[var(--store-primary)]/15"
            />
            {state.errors?.email && (
              <p className="mt-1 text-xs text-red-600">
                {state.errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-medium text-neutral-700"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-3 text-sm text-neutral-900 shadow-none outline-none transition focus:border-[var(--store-primary)] focus:bg-white focus:shadow-sm focus:ring-2 focus:ring-[var(--store-primary)]/15"
            />
            {state.errors?.password && (
              <p className="mt-1 text-xs text-red-600">
                {state.errors.password}
              </p>
            )}
          </div>

          {state.message && (
            <p role="alert" className="text-sm text-red-600">
              {state.message}
            </p>
          )}

          {googleError && (
            <p role="alert" className="text-sm text-red-600">
              {googleError}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full cursor-pointer rounded-lg bg-[var(--store-primary)] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-600">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="cursor-pointer font-semibold text-[var(--store-primary)] hover:underline"
          >
            Create one
          </Link>
        </p>
      </section>
    </main>
  );
}
