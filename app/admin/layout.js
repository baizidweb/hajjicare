import Link from "next/link";
import { requireRole } from "@/lib/auth";
import AdminThemeProvider from "@/components/providers/AdminThemeProvider";
import { logoutAction } from "@/app/actions/authActions";
export const metadata = { robots: { index: false, follow: false } };
const nav = [
  ["Dashboard", "/admin"],
  ["Products", "/admin/products"],
  ["Categories", "/admin/categories"],
  ["Orders", "/admin/orders"],
  ["Inventory", "/admin/inventory"],
  ["Customers", "/admin/customers"],
  ["Reviews", "/admin/reviews"],
  ["Marketing", "/admin/marketing"],
  ["Reports", "/admin/reports"],
  ["Storefront Pages", "/admin/storefront/pages"],
  ["Navigation", "/admin/storefront/navigation"],
  ["Media Library", "/admin/storefront/media"],
  ["Settings", "/admin/settings"],
];
export default async function AdminLayout({ children }) {
  const user = await requireRole(["admin", "manager", "staff"]);
  const visibleNav =
    user.role === "staff"
      ? nav.filter(([, href]) =>
          ["/admin", "/admin/orders", "/admin/inventory"].includes(href),
        )
      : nav;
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
          <div className="flex items-center gap-4 text-sm">
            <span>
              {user.name} · {user.role}
            </span>
            <form action={logoutAction}>
              <button className="font-medium text-rose-600">Logout</button>
            </form>
          </div>
        </header>
        <div className="grid w-full min-w-0 lg:grid-cols-[230px_minmax(0,1fr)]">
          <aside className="border-b border-slate-200 bg-white p-3 lg:min-h-[calc(100vh-65px)] lg:border-b-0 lg:border-r">
            <nav className="flex gap-1 overflow-x-auto lg:sticky lg:top-5 lg:flex-col">
              {visibleNav.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  className="shrink-0 rounded-lg px-2 py-2.5 text-sm text-slate-700 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </aside>
          <main className="min-w-0 w-full">{children}</main>
        </div>
      </div>
    </AdminThemeProvider>
  );
}
