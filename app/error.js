"use client";

export default function GlobalError({ reset }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
        <main className="max-w-md text-center">
          <h1 className="text-2xl font-semibold text-neutral-900">Something went wrong</h1>
          <p className="mt-2 text-sm text-neutral-600">Please try again. If the problem continues, contact support.</p>
          <button onClick={() => reset()} className="mt-6 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-900">Try again</button>
        </main>
      </body>
    </html>
  );
}
