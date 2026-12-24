"use client";

import { useActionState } from "react";
import Link from "next/link";
import { resetPasswordAction } from "@/actions/auth/auth-actions";

export default function ResetPasswordForm({ token }) {
  const [state, action, pending] = useActionState(resetPasswordAction, { success: false });
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      {state.message && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.message}</p>}
      <div>
        <label htmlFor="reset-password" className="mb-1.5 block text-sm font-medium text-store-foreground">New password</label>
        <input id="reset-password" name="password" type="password" required minLength={10} maxLength={128} autoComplete="new-password" className="h-11 w-full rounded-lg border border-store-border bg-white px-3 text-sm outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
      </div>
      <div>
        <label htmlFor="reset-confirm-password" className="mb-1.5 block text-sm font-medium text-store-foreground">Confirm new password</label>
        <input id="reset-confirm-password" name="confirmPassword" type="password" required minLength={10} maxLength={128} autoComplete="new-password" className="h-11 w-full rounded-lg border border-store-border bg-white px-3 text-sm outline-none focus:border-store-primary focus:ring-2 focus:ring-store-primary/15" />
      </div>
      <button disabled={pending || !token} className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-store-primary px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">{pending ? "Updating..." : "Update password"}</button>
      {!token && <p className="text-sm text-red-600">Reset token is missing. Request a new reset link.</p>}
      <p className="text-center text-sm text-store-muted"><Link href="/forgot-password" className="font-semibold text-store-primary hover:underline">Request another link</Link></p>
    </form>
  );
}
