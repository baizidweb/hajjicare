import RegisterForm from "@/components/store/auth/RegisterForm";

export const metadata = { title: "Create account | HajjiCare" };

export default function RegisterPage() {
  return (
    <main className="store-container flex min-h-[65vh] items-center justify-center py-12">
      <section className="w-full max-w-md rounded-lg border border-store-border bg-white p-6 sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-store-foreground">Create your account</h1>
          <p className="mt-2 text-sm text-store-muted">Join HajjiCare. We will email you a verification link to activate your account.</p>
        </div>
        <RegisterForm />
      </section>
    </main>
  );
}
