import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const metadata = { title: "Reset password | HajjiCare" };

export default async function ResetPasswordPage({ searchParams }) {
  const params = await searchParams;
  const token = typeof params?.token === "string" ? params.token : "";
  return (
    <main className="store-container flex min-h-[65vh] items-center justify-center py-12">
      <section className="w-full max-w-md rounded-lg border border-store-border bg-white p-6 sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-store-foreground">Set a new password</h1>
          <p className="mt-2 text-sm text-store-muted">Choose a strong password for your HajjiCare account.</p>
        </div>
        <ResetPasswordForm token={token} />
      </section>
    </main>
  );
}
