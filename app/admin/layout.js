import Link from "next/link";
import { requireRole } from "@/lib/auth";
import AdminThemeProvider from "@/components/providers/AdminThemeProvider";

export default async function AdminLayout({ children }) {
  const user = await requireRole(["admin", "manager", "staff"]);

  return (
    <AdminThemeProvider>
      <div className="min-h-screen bg-[var(--admin-background)] text-[var(--admin-foreground)]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[var(--admin-surface)] px-5 py-4">
          <Link
            href="/admin"
            className="font-semibold text-[var(--admin-primary)]"
          >
            HajjiCare Admin
          </Link>
          <div className="flex items-center gap-4 text-sm opacity-75">
            <span>
              {user.name} · {user.role}
            </span>
            <Link
              href="/admin/settings/appearance"
              className="font-medium hover:text-[var(--admin-primary)]"
            >
              Appearance
            </Link>
          </div>
        </header>
        {children}
      </div>
    </AdminThemeProvider>
  );
}
