"use client";

import { useActionState } from "react";
import Link from "next/link";
import Input from "@/components/shared/form/Input";
import { registerAction } from "@/actions/auth/auth-actions";

const initialState = { success: false, errors: {}, values: {} };

export default function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, initialState);

  return (
    <form action={action} className="space-y-5">
      {state.message && (
        <p
          role="alert"
          className="rounded-md border border-danger/20 bg-danger/10 px-3 py-2.5 text-sm text-danger"
        >
          {state.message}
        </p>
      )}

      <a
        href="/api/auth/google"
        className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-md border border-border bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
      >
        <GoogleIcon />
        Continue with Google
      </a>

      <div className="flex items-center gap-4 py-1">
        <span className="h-px flex-1 bg-border" />
        <span className="text-sm text-muted">Or register with email</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="register-name"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Full name
          </label>
          <Input
            id="register-name"
            name="name"
            type="text"
            placeholder="Enter your full name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
            defaultValue={state.values?.name || ""}
            aria-invalid={Boolean(state.errors?.name)}
            aria-describedby={state.errors?.name ? "register-name-error" : undefined}
            className="h-12 w-full rounded-md border border-border bg-surface px-3.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
          />
          {state.errors?.name && (
            <p id="register-name-error" className="mt-1.5 text-sm text-danger">
              {state.errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Email address
          </label>
          <Input
            id="register-email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            defaultValue={state.values?.email || ""}
            aria-invalid={Boolean(state.errors?.email)}
            aria-describedby={state.errors?.email ? "register-email-error" : undefined}
            className="h-12 w-full rounded-md border border-border bg-surface px-3.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
          />
          {state.errors?.email && (
            <p id="register-email-error" className="mt-1.5 text-sm text-danger">
              {state.errors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Password
          </label>
          <Input
            id="register-password"
            name="password"
            type="password"
            placeholder="Create a strong password"
            autoComplete="new-password"
            required
            minLength={10}
            maxLength={128}
            aria-invalid={Boolean(state.errors?.password)}
            aria-describedby={state.errors?.password ? "register-password-error" : undefined}
            className="h-12 w-full rounded-md border border-border bg-surface px-3.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
          />
          {state.errors?.password && (
            <p id="register-password-error" className="mt-1.5 text-sm text-danger">
              {state.errors.password}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-confirm-password"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Confirm password
          </label>
          <Input
            id="register-confirm-password"
            name="confirmPassword"
            type="password"
            placeholder="Enter your password again"
            autoComplete="new-password"
            required
            minLength={10}
            maxLength={128}
            aria-invalid={Boolean(state.errors?.confirmPassword)}
            aria-describedby={state.errors?.confirmPassword ? "register-confirm-password-error" : undefined}
            className="h-12 w-full rounded-md border border-border bg-surface px-3.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
          />
          {state.errors?.confirmPassword && (
            <p id="register-confirm-password-error" className="mt-1.5 text-sm text-danger">
              {state.errors.confirmPassword}
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Creating account..." : "Create account"}
      </button>

      <p className="pt-1 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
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
