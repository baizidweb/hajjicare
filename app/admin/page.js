import {
  ArrowUpRight,
  Boxes,
  CirclePlus,
  ClipboardList,
  FolderTree,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";
import Link from "next/link";
import { getAdminDashboardStats } from "@/services/admin/dashboard-service";

const shortcuts = [
  { label: "Add a product", description: "Create a new item in your catalog.", href: "/admin/products", icon: Package },
  { label: "Manage categories", description: "Organize your store navigation.", href: "/admin/categories", icon: FolderTree },
  { label: "Review orders", description: "Keep track of customer purchases.", href: "/admin/orders", icon: ShoppingBag },
];

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();

  const overview = [
    { label: "Total products", value: stats.productCount, note: `${stats.activeProductCount} currently active`, icon: Package, tint: "bg-indigo-50 text-indigo-600" },
    { label: "Categories", value: stats.categoryCount, note: `${stats.activeCategoryCount} visible in storefront`, icon: FolderTree, tint: "bg-emerald-50 text-emerald-600" },
    { label: "Orders", value: stats.orderCount, note: "All recorded orders", icon: ShoppingBag, tint: "bg-amber-50 text-amber-600" },
    { label: "Catalog health", value: stats.categoryCount && stats.productCount ? "Ready" : "Setup", note: "Based on catalog setup", icon: Boxes, tint: "bg-sky-50 text-sky-600" },
  ];

  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <section className="relative overflow-hidden rounded-lg bg-gradient-to-br from-[#3730A3] via-[#4F46E5] to-[#6366F1] px-5 py-6 text-white sm:px-7 sm:py-7">
        <div className="pointer-events-none absolute -right-12 -top-20 size-64 rounded-full border-[36px] border-white/[0.06]" />
        <div className="pointer-events-none absolute -bottom-24 right-36 size-52 rounded-full border-[28px] border-white/[0.06]" />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-100">HajjiCare workspace</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-[30px]">Your store, at a glance.</h2>
            <p className="mt-2 max-w-xl text-xs leading-6 text-indigo-100 sm:text-sm">Manage your catalog, keep navigation organized, and monitor the essentials from one place.</p>
          </div>
          <Link href="/" target="_blank" className="inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/20">
            View storefront <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>

      <section className="mt-5 grid gap-3 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Store overview">
        {overview.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.label} className="rounded-lg border border-slate-200/80 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">{item.label}</p>
                <span className={`flex size-9 items-center justify-center rounded-lg ${item.tint}`}><Icon size={17} strokeWidth={1.8} /></span>
              </div>
              <p className="mt-4 text-[26px] font-semibold tracking-tight text-slate-900">{typeof item.value === "number" ? item.value.toLocaleString() : item.value}</p>
              <p className="mt-1 text-[10px] text-slate-400">{item.note}</p>
            </article>
          );
        })}
      </section>

      <section className="mt-5 grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <div className="rounded-lg border border-slate-200/80 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Get your catalog ready</h3>
              <p className="mt-1 text-xs text-slate-400">A practical starting point for your store setup.</p>
            </div>
            <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-indigo-600">Getting started</span>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link href="/admin/categories" className="group flex items-start gap-3 rounded-lg border border-slate-100 p-3.5 transition-colors hover:border-indigo-100 hover:bg-indigo-50/50">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 group-hover:bg-white"><FolderTree size={17} /></span>
              <span><span className="block text-xs font-semibold text-slate-700">Organize categories</span><span className="mt-1 block text-[10px] leading-5 text-slate-400">Create parent and child categories for your navigation.</span></span>
            </Link>
            <Link href="/admin/products" className="group flex items-start gap-3 rounded-lg border border-slate-100 p-3.5 transition-colors hover:border-indigo-100 hover:bg-indigo-50/50">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 group-hover:bg-white"><Package size={17} /></span>
              <span><span className="block text-xs font-semibold text-slate-700">Add products</span><span className="mt-1 block text-[10px] leading-5 text-slate-400">Build the product catalog customers can browse.</span></span>
            </Link>
          </div>
          <div className="mt-5 rounded-lg bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700"><ClipboardList size={15} className="text-indigo-500" /> Live catalog snapshot</div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div><p className="text-[10px] text-slate-400">Active categories</p><p className="mt-1 text-lg font-semibold tabular-nums text-slate-800">{stats.activeCategoryCount}</p></div>
              <div><p className="text-[10px] text-slate-400">Active products</p><p className="mt-1 text-lg font-semibold tabular-nums text-slate-800">{stats.activeProductCount}</p></div>
              <div className="col-span-2 sm:col-span-1"><p className="text-[10px] text-slate-400">Total orders</p><p className="mt-1 text-lg font-semibold tabular-nums text-slate-800">{stats.orderCount}</p></div>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200/80 bg-white p-5 sm:p-6">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Quick actions</h3>
            <p className="mt-1 text-xs text-slate-400">Jump straight into common tasks.</p>
          </div>
          <div className="mt-4 space-y-2.5">
            {shortcuts.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.label} href={item.href} className="group flex items-center gap-3 rounded-lg border border-slate-100 p-3 transition-colors hover:border-indigo-100 hover:bg-indigo-50/50">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition-colors group-hover:bg-white group-hover:text-indigo-600"><Icon size={17} /></span>
                  <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-slate-700">{item.label}</span><span className="mt-1 block text-[10px] text-slate-400">{item.description}</span></span>
                  <CirclePlus size={15} className="text-slate-300 transition-colors group-hover:text-indigo-600" />
                </Link>
              );
            })}
          </div>
          <div className="mt-5 flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50/70 p-3 text-[10px] leading-5 text-amber-800">
            <Users size={14} className="mt-0.5 shrink-0" />
            Dashboard figures are live database counts. Revenue and operational analytics will be added with the order reporting workflow.
          </div>
        </div>
      </section>
    </div>
  );
}
