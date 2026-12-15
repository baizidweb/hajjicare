
"use client";

import Link from "next/link";
import { useActionState } from "react";

import { registerAction } from "@/app/actions/authActions";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";

const initialState = {
  success: false,
  message: "",
  errors: {},
};

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(
    registerAction,
    initialState
  );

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
          Create your account
        </h1>

        <p className="mt-2 text-sm text-neutral-500">
          Join HajjiCare to prepare for your journey.
        </p>

        <div className="mt-6">
          <GoogleAuthButton />
        </div>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-neutral-200" />

          <span className="text-xs font-medium uppercase text-neutral-400">
            Or register with email
          </span>

          <div className="h-px flex-1 bg-neutral-200" />
        </div>

        <form action={formAction} className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="mb-1.5 block text-sm font-medium text-neutral-700"
            >
              Full name
            </label>

            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              maxLength={80}
              placeholder="Your full name"
              className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-3 text-sm text-neutral-900 shadow-none outline-none transition focus:border-[var(--store-primary)] focus:bg-white focus:shadow-sm focus:ring-2 focus:ring-[var(--store-primary)]/15"
            />

            {state.errors?.name && (
              <p className="mt-1 text-xs text-red-600">
                {state.errors.name}
              </p>
            )}
          </div>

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
              autoComplete="new-password"
              required
              placeholder="Create a password"
              className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-3 text-sm text-neutral-900 shadow-none outline-none transition focus:border-[var(--store-primary)] focus:bg-white focus:shadow-sm focus:ring-2 focus:ring-[var(--store-primary)]/15"
            />

            {state.errors?.password && (
              <p className="mt-1 text-xs text-red-600">
                {state.errors.password}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-1.5 block text-sm font-medium text-neutral-700"
            >
              Confirm password
            </label>

            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              placeholder="Confirm your password"
              className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-3 text-sm text-neutral-900 shadow-none outline-none transition focus:border-[var(--store-primary)] focus:bg-white focus:shadow-sm focus:ring-2 focus:ring-[var(--store-primary)]/15"
            />

            {state.errors?.confirmPassword && (
              <p className="mt-1 text-xs text-red-600">
                {state.errors.confirmPassword}
              </p>
            )}
          </div>

          {state.message && (
            <p role="alert" className="text-sm text-red-600">
              {state.message}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full cursor-pointer rounded-lg bg-[var(--store-primary)] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-600">
          Already have an account?{" "}
          <Link
            href="/login"
            className="cursor-pointer font-semibold text-[var(--store-primary)] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
