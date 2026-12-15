import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-semibold text-[var(--store-primary)]">404</p>
      <h1 className="mt-2 text-3xl font-semibold text-neutral-900">Page not found</h1>
      <Link href="/" className="mt-6 rounded-lg bg-[var(--store-primary)] px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90">Back to home</Link>
    </main>
  );
}
