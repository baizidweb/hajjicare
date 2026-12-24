import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export const metadata = { title: "Forgot password | HajjiCare" };

export default function ForgotPasswordPage() {
  return (
    <main className="store-container flex min-h-[65vh] items-center justify-center py-12">
      <section className="w-full max-w-md rounded-lg border border-store-border bg-white p-6 sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-store-foreground">Forgot password?</h1>
          <p className="mt-2 text-sm text-store-muted">Enter your account email and we will send a secure reset link.</p>
        </div>
        <ForgotPasswordForm />
      </section>
    </main>
  );
}
