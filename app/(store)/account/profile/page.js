import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { logoutAction } from "@/actions/auth/auth-actions";

export const metadata = { title: "My profile | HajjiCare" };

export default async function ProfilePage() {
  const user = await getCurrentUser();

  if (!user) redirect("/login?redirect=%2Faccount%2Fprofile");

  return (
    <main className="store-container min-h-[50vh] py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-store-foreground">My profile</h1>
          <p className="mt-2 text-sm text-store-muted">Your HajjiCare account details.</p>
        </div>
        <form action={logoutAction}>
          <button className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-store-border px-4 text-sm font-semibold text-store-foreground transition-colors hover:bg-store-background">Sign out</button>
        </form>
      </div>
      <section className="mt-6 max-w-xl rounded-lg border border-store-border bg-white p-5">
        <dl className="space-y-4">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-store-muted">Name</dt>
            <dd className="mt-1 text-sm font-medium text-store-foreground">{user.name || "Not provided"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-store-muted">Email</dt>
            <dd className="mt-1 text-sm font-medium text-store-foreground">{user.email}</dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
