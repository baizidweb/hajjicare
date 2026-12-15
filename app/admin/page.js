import Link from "next/link";

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <p className="text-sm font-semibold text-[var(--admin-primary)]">HAJJICARE CONTROL PANEL</p>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">Dashboard foundation</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
        Authentication, database access and independent theme foundations are in place. Feature modules will be added incrementally.
      </p>
      <Link href="/admin/settings/appearance" className="mt-6 inline-flex rounded-lg bg-[var(--admin-primary)] px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90">
        Configure appearance
      </Link>
    </main>
  );
}
