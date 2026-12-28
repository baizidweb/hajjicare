import RegisterForm from "@/components/store/auth/RegisterForm";

export const metadata = { title: "Create account | HajjiCare" };

const benefits = [
  "Track your orders and delivery updates",
  "Save your addresses for faster checkout",
  "Keep your favourite products in one place",
];

export default function RegisterPage() {
  return (
    <main className="store-container flex min-h-[calc(100svh-5rem)] items-center justify-center bg-background py-10 sm:py-14">
      <section className="grid w-full max-w-5xl overflow-hidden rounded-lg border border-border bg-surface lg:grid-cols-2">
        <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex xl:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-36 -left-24 size-96 rounded-full border border-white/10"
          />
          <div className="relative">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-lg font-bold tracking-tight"
            >
              <span className="flex size-9 items-center justify-center rounded-md border border-white/20 bg-white/10 text-sm">
                H
              </span>
              HajjiCare
            </Link>
          </div>

          <div className="relative my-12">
            <p className="mb-4 text-sm font-semibold tracking-wide text-white/70">
              YOUR JOURNEY, MADE EASIER
            </p>
            <h1 className="max-w-md text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
              A better way to prepare for your sacred journey.
            </h1>
            <p className="mt-5 max-w-sm text-base leading-7 text-white/75">
              Create your HajjiCare account and keep your essentials, orders
              and shopping details together.
            </p>
          </div>

          <ul className="relative space-y-4">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-center gap-3 text-sm text-white/90">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <svg viewBox="0 0 20 20" fill="none" className="size-3.5" aria-hidden="true">
                    <path d="m4 10 4 4 8-8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                {benefit}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <Link href="/" className="mb-7 inline-flex items-center gap-2 text-base font-bold tracking-tight text-primary lg:hidden">
                <span className="flex size-8 items-center justify-center rounded-md bg-primary text-sm text-primary-foreground">
                  H
                </span>
                HajjiCare
              </Link>
              <p className="mb-2 text-sm font-semibold text-primary">
                GET STARTED
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-foreground">
                Create your account
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Join HajjiCare to manage your orders, addresses and wishlist.
              </p>
            </div>
            <RegisterForm />
            <p className="mt-7 text-center text-xs leading-5 text-muted">
              By creating an account, you agree to our terms and privacy policy.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
