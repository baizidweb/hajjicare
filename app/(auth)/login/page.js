import LoginForm from "@/components/auth/LoginForm";

export const metadata = { title: "Sign in | HajjiCare" };

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  const redirectTo = typeof params?.redirect === "string" ? params.redirect : "/account/profile";
  const authError = typeof params?.error === "string" ? params.error : "";
  const notice = params?.verified === "1"
    ? "Your email has been verified. You can now sign in."
    : params?.password_reset === "1"
      ? "Your password has been updated. Sign in with your new password."
      : "";

  return (
    <main className="store-container flex min-h-[65vh] items-center justify-center py-12">
      <section className="w-full max-w-md rounded-lg border border-store-border bg-white p-6 sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-store-foreground">Welcome back</h1>
          <p className="mt-2 text-sm text-store-muted">Sign in to your HajjiCare account.</p>
        </div>
        <LoginForm redirectTo={redirectTo} authError={authError} notice={notice} />
      </section>
    </main>
  );
}
