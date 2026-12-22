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
    { label: "Total products", value: stats.productCount, note: `${stats.activeProductCount} currently active`, icon: Package, tint: "bg-[#E8F0EB] text-[#0B5B3B]" },
    { label: "Categories", value: stats.categoryCount, note: `${stats.activeCategoryCount} visible in storefront`, icon: FolderTree, tint: "bg-[#E8F0EB] text-[#0B5B3B]" },
    { label: "Orders", value: stats.orderCount, note: "All recorded orders", icon: ShoppingBag, tint: "bg-[#F7F0E2] text-[#6B4A2B]" },
    { label: "Catalog health", value: stats.categoryCount && stats.productCount ? "Ready" : "Setup", note: "Based on catalog setup", icon: Boxes, tint: "bg-[#EAF3F7] text-[#1683B8]" },
  ];

  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <section className="relative overflow-hidden rounded-md bg-gradient-to-br from-[#0A3F2D] via-[#0B5B3B] to-[#126B49] px-5 py-6 text-white sm:px-7 sm:py-7">
        <div className="pointer-events-none absolute -right-8 -top-12 size-48 rotate-12 rounded-md border-[24px] border-white/[0.06]" />
        <div className="pointer-events-none absolute -bottom-16 right-36 size-40 -rotate-12 rounded-md border-[20px] border-white/[0.06]" />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75">HajjiCare workspace</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-[30px]">Your store, at a glance.</h2>
            <p className="mt-2 max-w-xl text-xs leading-6 text-white/75 sm:text-sm">Manage your catalog, keep navigation organized, and monitor the essentials from one place.</p>
          </div>
          <Link href="/" target="_blank" className="inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-md border border-white/25 bg-white/10 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/20">
            View storefront <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>

      <section className="mt-5 grid gap-3 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Store overview">
        {overview.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.label} className="rounded-md border border-[#E5E9E5] bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#68736C]">{item.label}</p>
                <span className={`flex size-9 items-center justify-center rounded-md ${item.tint}`}><Icon size={17} strokeWidth={1.8} /></span>
              </div>
              <p className="mt-4 text-[26px] font-semibold tracking-tight text-[#17211B]">{typeof item.value === "number" ? item.value.toLocaleString() : item.value}</p>
              <p className="mt-1 text-[10px] text-[#68736C]">{item.note}</p>
            </article>
          );
        })}
      </section>

      <section className="mt-5 grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <div className="rounded-md border border-[#E5E9E5] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#17211B]">Get your catalog ready</h3>
              <p className="mt-1 text-xs text-[#68736C]">A practical starting point for your store setup.</p>
            </div>
            <span className="rounded-sm bg-[#E8F0EB] px-2.5 py-1 text-[10px] font-semibold text-[#0B5B3B]">Getting started</span>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link href="/admin/categories" className="group flex items-start gap-3 rounded-sm border border-[#E5E9E5] p-3.5 transition-colors hover:border-[#C8A96B]/50 hover:bg-[#E8F0EB]/50">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-[#E8F0EB] text-[#0B5B3B] group-hover:bg-white"><FolderTree size={17} /></span>
              <span><span className="block text-xs font-semibold text-[#17211B]">Organize categories</span><span className="mt-1 block text-[10px] leading-5 text-[#68736C]">Create parent and child categories for your navigation.</span></span>
            </Link>
            <Link href="/admin/products" className="group flex items-start gap-3 rounded-md border border-[#E5E9E5] p-3.5 transition-colors hover:border-[#C8A96B]/50 hover:bg-[#E8F0EB]/50">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-[#F0F2ED] text-[#46534B] group-hover:bg-white"><Package size={17} /></span>
              <span><span className="block text-xs font-semibold text-[#17211B]">Add products</span><span className="mt-1 block text-[10px] leading-5 text-[#68736C]">Build the product catalog customers can browse.</span></span>
            </Link>
          </div>
          <div className="mt-5 rounded-sm bg-[#F7F8F5] px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#17211B]"><ClipboardList size={15} className="text-[#0B5B3B]" /> Live catalog snapshot</div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div><p className="text-[10px] text-[#68736C]">Active categories</p><p className="mt-1 text-lg font-semibold tabular-nums text-[#17211B]">{stats.activeCategoryCount}</p></div>
              <div><p className="text-[10px] text-[#68736C]">Active products</p><p className="mt-1 text-lg font-semibold tabular-nums text-[#17211B]">{stats.activeProductCount}</p></div>
              <div className="col-span-2 sm:col-span-1"><p className="text-[10px] text-[#68736C]">Total orders</p><p className="mt-1 text-lg font-semibold tabular-nums text-[#17211B]">{stats.orderCount}</p></div>
            </div>
          </div>
        </div>

        <div className="rounded-md border border-[#E5E9E5] bg-white p-5 sm:p-6">
          <div>
            <h3 className="text-sm font-semibold text-[#17211B]">Quick actions</h3>
            <p className="mt-1 text-xs text-[#68736C]">Jump straight into common tasks.</p>
          </div>
          <div className="mt-4 space-y-2.5">
            {shortcuts.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.label} href={item.href} className="group flex items-center gap-3 rounded-sm border border-[#E5E9E5] p-3 transition-colors hover:border-[#C8A96B]/50 hover:bg-[#E8F0EB]/50">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-[#F0F2ED] text-[#46534B] transition-colors group-hover:bg-white group-hover:text-[#0B5B3B]"><Icon size={17} /></span>
                  <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-[#17211B]">{item.label}</span><span className="mt-1 block text-[10px] text-[#68736C]">{item.description}</span></span>
                  <CirclePlus size={15} className="text-slate-300 transition-colors group-hover:text-[#0B5B3B]" />
                </Link>
              );
            })}
          </div>
          <div className="mt-5 flex items-start gap-2 rounded-sm border border-[#C8A96B]/45 bg-[#C8A96B]/10 p-3 text-[10px] leading-5 text-[#6B4A2B]">
            <Users size={14} className="mt-0.5 shrink-0" />
            Dashboard figures are live database counts. Revenue and operational analytics will be added with the order reporting workflow.
          </div>
        </div>
      </section>
    </div>
  );
}
