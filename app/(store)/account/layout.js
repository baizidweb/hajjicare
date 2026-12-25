import { redirect } from "next/navigation";
import Link from "next/link";
import { logoutAction } from "@/actions/auth/auth-actions";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import AccountNavigation from "@/components/store/account/AccountNavigation";

export default async function AccountLayout({ children }) {
  const user = await getCurrentUser();

  if (!user || user.role !== "user") {
    redirect("/login?redirect=%2Faccount");
  }

  return (
    <main className="min-h-[65vh] bg-store-background">
      <div className="store-container py-6 sm:py-9">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-store-primary">HajjiCare account</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-store-foreground sm:text-3xl">My account</h1>
            <p className="mt-1 text-xs text-store-muted">Welcome back, {user.name || "there"}.</p>
          </div>
          <Link href="/shop" className="text-xs font-semibold text-store-primary hover:underline">Continue shopping</Link>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-7">
          <aside className="space-y-3 lg:sticky lg:top-24">
            <div className="rounded-lg border border-store-border bg-white p-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-store-primary/[0.08] text-sm font-bold text-store-primary">
                  {(user.name || user.email || "H").slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-store-foreground">{user.name || "HajjiCare customer"}</p>
                  <p className="truncate text-[11px] text-store-muted">{user.email}</p>
                </div>
              </div>
            </div>
            <AccountNavigation />
            <form action={logoutAction}>
              <button className="h-10 w-full cursor-pointer rounded-md border border-store-border bg-white px-3 text-xs font-semibold text-store-text-secondary transition-colors hover:border-store-danger/30 hover:bg-store-danger/5 hover:text-store-danger">
                Sign out
              </button>
            </form>
          </aside>

          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </main>
  );
}
