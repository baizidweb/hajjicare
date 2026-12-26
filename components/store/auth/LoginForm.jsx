"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/actions/auth/auth-actions";

const initialState = { success: false, errors: {}, values: {} };

export default function LoginForm({
  redirectTo = "/account/profile",
  authError = "",
}) {
  const [state, action, pending] = useActionState(loginAction, initialState);
  const googleMessage =
    authError === "google_not_configured"
      ? "Google sign-in is not configured yet."
      : authError === "account_unavailable"
        ? "This account is currently unavailable."
        : authError === "google_cancelled"
          ? "Google sign-in was cancelled."
          : authError
            ? "Google sign-in could not be completed. Please try again."
            : "";

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="redirect" value={redirectTo} />
      {(state.message || googleMessage) && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {state.message || googleMessage}
        </p>
      )}
      <div>
        <label
          htmlFor="login-email"
          className="mb-1.5 block text-sm font-medium text-store-foreground"
        >
          Email address
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          defaultValue={state.values?.email || ""}
          className="h-11 w-full rounded-lg border border-store-border bg-white px-3 text-sm outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/15"
        />
        {state.errors?.email && (
          <p className="mt-1 text-xs text-red-600">{state.errors.email}</p>
        )}
      </div>
      <div>
        <label
          htmlFor="login-password"
          className="mb-1.5 block text-sm font-medium text-store-foreground"
        >
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={128}
          className="h-11 w-full rounded-lg border border-store-border bg-white px-3 text-sm outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/15"
        />
        {state.errors?.password && (
          <p className="mt-1 text-xs text-red-600">{state.errors.password}</p>
        )}
      </div>
      <button
        disabled={pending}
        className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-store-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-store-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>
      <div className="relative py-1 text-center text-xs text-store-muted">
        <span className="bg-white px-3">OR CONTINUE WITH</span>
        <span className="absolute left-0 right-0 top-1/2 -z-10 border-t border-store-border" />
      </div>
      <a
        href={"/api/auth/google?returnTo=" + encodeURIComponent(redirectTo)}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-store-border bg-white text-sm font-semibold text-store-foreground transition-colors hover:bg-store-background"
      >
        <GoogleIcon /> Continue with Google
      </a>
      <div className="text-center text-sm text-store-muted">
        New to HajjiCare?{" "}
        <Link
          href="/register"
          className="font-semibold text-store-primary hover:underline"
        >
          Create an account
        </Link>
      </div>
    </form>
  );
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.63 5.92c4.46-4.13 7.14-10.2 7.14-17.57Z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.9-5.88l-7.63-5.92c-2.12 1.42-4.84 2.27-8.27 2.27-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
      />
    </svg>
  );
}
