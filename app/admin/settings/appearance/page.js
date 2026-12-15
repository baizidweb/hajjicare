"use client";

import { useAdminTheme } from "@/components/providers/AdminThemeProvider";
import { useStorefrontTheme } from "@/components/providers/StorefrontThemeProvider";
import { dashboardThemes, storefrontThemes } from "@/config/themes";

export default function AppearanceSettingsPage() {
  const { theme: storeTheme, setTheme: setStoreTheme } = useStorefrontTheme();
  const { theme: adminTheme, setTheme: setAdminTheme } = useAdminTheme();

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-5 py-10">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Appearance</h1>
        <p className="mt-2 text-sm text-slate-600">Storefront and dashboard themes are managed independently in this browser for now.</p>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">Storefront theme</h2>
        <p className="mt-1 text-sm text-slate-500">This selection changes the customer-facing storefront theme.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {Object.entries(storefrontThemes).map(([key, item]) => (
            <button key={key} type="button" onClick={() => setStoreTheme(key)} aria-pressed={storeTheme === key} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-left transition ${storeTheme === key ? "border-2 border-[var(--admin-primary)] bg-slate-50" : "border-slate-200 hover:border-slate-400"}`}>
              <span className="h-10 w-10 shrink-0 rounded-lg" style={{ backgroundColor: item.primary }} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-slate-900">{item.name}</span>
                <span className="block text-xs text-slate-500">{item.primary} · {item.accent}</span>
              </span>
              {storeTheme === key && <span className="text-xs font-semibold text-[var(--admin-primary)]">Active</span>}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">Dashboard theme</h2>
        <p className="mt-1 text-sm text-slate-500">Changing this selection does not change the storefront.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {Object.entries(dashboardThemes).map(([key, item]) => (
            <button key={key} type="button" onClick={() => setAdminTheme(key)} aria-pressed={adminTheme === key} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-left transition ${adminTheme === key ? "border-2 border-[var(--admin-primary)] bg-slate-50" : "border-slate-200 hover:border-slate-400"}`}>
              <span className="h-10 w-10 shrink-0 rounded-lg" style={{ backgroundColor: item.primary }} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-slate-900">{item.name}</span>
                <span className="block text-xs text-slate-500">{item.primary}</span>
              </span>
              {adminTheme === key && <span className="text-xs font-semibold text-[var(--admin-primary)]">Active</span>}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
