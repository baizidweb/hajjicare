"use client";

import { useActionState } from "react";
import Link from "next/link";
import { verifyEmailAction, resendVerificationAction } from "@/actions/auth/auth-actions";

export function VerifyEmailForm({ token, sent }) {
  const [verifyState, verifyAction, verifying] = useActionState(verifyEmailAction, { success: false });
  const [resendState, resendAction, resending] = useActionState(resendVerificationAction, { success: false });

  return (
    <div className="space-y-5">
      {sent && <p className="rounded-lg bg-store-background px-3 py-3 text-sm text-store-foreground">We sent a verification link if your account was created successfully. Check your inbox and spam folder.</p>}
      {token ? (
        <form action={verifyAction} className="space-y-3">
          <input type="hidden" name="token" value={token} />
          {verifyState.message && <p role="alert" className="text-sm text-red-600">{verifyState.message}</p>}
          <button disabled={verifying} className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-store-primary px-4 text-sm font-semibold text-white disabled:opacity-60">{verifying ? "Verifying..." : "Verify email address"}</button>
        </form>
      ) : (
        <form action={resendAction} className="space-y-3">
          {resendState.message && <p role="status" className="rounded-lg bg-store-background px-3 py-3 text-sm text-store-foreground">{resendState.message}</p>}
          <label htmlFor="resend-email" className="block text-sm font-medium text-store-foreground">Email address</label>
          <input id="resend-email" name="email" type="email" required autoComplete="email" className="h-11 w-full rounded-lg border border-store-border bg-white px-3 text-sm outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
          <button disabled={resending} className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-lg border border-store-border px-4 text-sm font-semibold text-store-foreground disabled:opacity-60">{resending ? "Sending..." : "Resend verification email"}</button>
        </form>
      )}
      <p className="text-center text-sm text-store-muted"><Link href="/login" className="font-semibold text-store-primary hover:underline">Back to sign in</Link></p>
    </div>
  );
}
