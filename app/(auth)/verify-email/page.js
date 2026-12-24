import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";

export const metadata = { title: "Verify email | HajjiCare" };

export default async function VerifyEmailPage({ searchParams }) {
  const params = await searchParams;
  const token = typeof params?.token === "string" ? params.token : "";
  const sent = params?.sent === "1";
  return (
    <main className="store-container flex min-h-[65vh] items-center justify-center py-12">
      <section className="w-full max-w-md rounded-lg border border-store-border bg-white p-6 sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-store-foreground">{token ? "Confirm your email" : "Check your inbox"}</h1>
          <p className="mt-2 text-sm text-store-muted">{token ? "Confirm your email address to activate your account." : "Verify your email address to finish creating your account."}</p>
        </div>
        <VerifyEmailForm token={token} sent={sent} />
      </section>
    </main>
  );
}
