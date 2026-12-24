"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestPasswordResetAction } from "@/actions/auth/auth-actions";

export default function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordResetAction, { success: false });
  return (
    <form action={action} className="space-y-4">
      {state.message && <p role="status" className="rounded-lg bg-store-background px-3 py-3 text-sm text-store-foreground">{state.message}</p>}
      <div>
        <label htmlFor="forgot-email" className="mb-1.5 block text-sm font-medium text-store-foreground">Email address</label>
        <input id="forgot-email" name="email" type="email" required autoComplete="email" className="h-11 w-full rounded-lg border border-store-border bg-white px-3 text-sm outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
      </div>
      <button disabled={pending} className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-store-primary px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">{pending ? "Sending..." : "Send reset link"}</button>
      <p className="text-center text-sm text-store-muted"><Link href="/login" className="font-semibold text-store-primary hover:underline">Back to sign in</Link></p>
    </form>
  );
}
