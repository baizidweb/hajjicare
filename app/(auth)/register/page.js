import RegisterForm from "@/components/store/auth/RegisterForm";

export const metadata = { title: "Create account | HajjiCare" };

export default function RegisterPage() {
  return (
    <main className="store-container flex min-h-screen items-center justify-center bg-background px-4 py-10 sm:py-14">
      <section className="w-full max-w-md rounded-lg border border-border bg-surface p-6 sm:p-8">
        <div className="mb-8 text-center">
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
