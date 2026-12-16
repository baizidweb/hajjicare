import Link from "next/link";

export const metadata = { robots: { index: false, follow: false } };

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-semibold text-neutral-900">Access denied</h1>
      <p className="mt-2 text-sm text-neutral-600">Your account does not have permission to open this page.</p>
      <Link href="/" className="mt-6 rounded-lg bg-[var(--store-primary)] px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90">Back to home</Link>
    </main>
  );
}
