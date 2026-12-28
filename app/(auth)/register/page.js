import Link from "next/link";
import RegisterForm from "@/components/store/auth/RegisterForm";

export const metadata = { title: "Create account | HajjiCare" };

export default function RegisterPage() {
  return (
    <main className="store-container flex min-h-screen items-center justify-center bg-background px-4 py-10 sm:py-14">
      <section className="w-full max-w-md rounded-lg border border-border bg-surface p-6 sm:p-8">
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="mb-7 inline-flex items-center gap-2 text-lg font-bold tracking-tight text-primary"
          >
            <span className="flex size-9 items-center justify-center rounded-md bg-primary text-sm text-primary-foreground">
              H
            </span>
            HajjiCare
          </Link>

          <p className="mb-2 text-sm font-semibold text-primary">
            GET STARTED
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Create your account
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Join HajjiCare to manage your orders, addresses and wishlist.
          </p>
        </div>

        <RegisterForm />
      </section>
    </main>
  );
}
