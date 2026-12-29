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
import { getAdminDashboardStats } from "@/services/admin/dashboard";

const shortcuts = [
  { label: "Add a product", description: "Create a new item in your catalog.", href: "/admin/products", icon: Package },
  { label: "Manage categories", description: "Organize your store navigation.", href: "/admin/categories", icon: FolderTree },
  { label: "Review orders", description: "Keep track of customer purchases.", href: "/admin/orders", icon: ShoppingBag },
];

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();

  const overview = [
    { label: "Total products", value: stats.productCount, note: `${stats.activeProductCount} currently active`, icon: Package, tint: "bg-primary-subtle text-primary" },
    { label: "Categories", value: stats.categoryCount, note: `${stats.activeCategoryCount} visible in storefront`, icon: FolderTree, tint: "bg-primary-subtle text-primary" },
    { label: "Orders", value: stats.orderCount, note: "All recorded orders", icon: ShoppingBag, tint: "bg-accent/15 text-bronze" },
    { label: "Catalog health", value: stats.categoryCount && stats.productCount ? "Ready" : "Setup", note: "Based on catalog setup", icon: Boxes, tint: "bg-info/10 text-info" },
  ];

  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <section className="relative overflow-hidden rounded-md bg-gradient-to-br from-deep-green via-primary to-primary-hover px-5 py-6 text-white sm:px-7 sm:py-7">
        <div className="pointer-events-none absolute -right-8 -top-12 size-48 rotate-12 rounded-md border-[24px] border-inverse/6" />
        <div className="pointer-events-none absolute -bottom-16 right-36 size-40 -rotate-12 rounded-md border-[20px] border-inverse/6" />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-inverse/75">HajjiCare workspace</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-[30px]">Your store, at a glance.</h2>
            <p className="mt-2 max-w-xl text-xs leading-6 text-inverse/75 sm:text-sm">Manage your catalog, keep navigation organized, and monitor the essentials from one place.</p>
          </div>
          <Link href="/" target="_blank" className="inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-md border border-inverse/25 bg-inverse/10 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-inverse/20">
            View storefront <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>

      <section className="mt-5 grid gap-3 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Store overview">
        {overview.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.label} className="rounded-md border border-border-muted bg-surface p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted">{item.label}</p>
                <span className={`flex size-9 items-center justify-center rounded-md ${item.tint}`}><Icon size={17} strokeWidth={1.8} /></span>
              </div>
              <p className="mt-4 text-[26px] font-semibold tracking-tight text-foreground">{typeof item.value === "number" ? item.value.toLocaleString() : item.value}</p>
              <p className="mt-1 text-[10px] text-muted">{item.note}</p>
            </article>
          );
        })}
      </section>

      <section className="mt-5 grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <div className="rounded-md border border-border-muted bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Get your catalog ready</h3>
              <p className="mt-1 text-xs text-muted">A practical starting point for your store setup.</p>
            </div>
            <span className="rounded-md bg-primary-subtle px-2.5 py-1 text-[10px] font-semibold text-primary">Getting started</span>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link href="/admin/categories" className="group flex items-start gap-3 rounded-md border border-border-muted p-3.5 transition-colors hover:border-accent/50 hover:bg-primary-subtle/50">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-primary group-hover:bg-surface"><FolderTree size={17} /></span>
              <span><span className="block text-xs font-semibold text-foreground">Organize categories</span><span className="mt-1 block text-[10px] leading-5 text-muted">Create parent and child categories for your navigation.</span></span>
            </Link>
            <Link href="/admin/products" className="group flex items-start gap-3 rounded-md border border-border-muted p-3.5 transition-colors hover:border-accent/50 hover:bg-primary-subtle/50">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background-secondary text-secondary group-hover:bg-surface"><Package size={17} /></span>
              <span><span className="block text-xs font-semibold text-foreground">Add products</span><span className="mt-1 block text-[10px] leading-5 text-muted">Build the product catalog customers can browse.</span></span>
            </Link>
          </div>
          <div className="mt-5 rounded-md bg-background px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground"><ClipboardList size={15} className="text-primary" /> Live catalog snapshot</div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div><p className="text-[10px] text-muted">Active categories</p><p className="mt-1 text-lg font-semibold tabular-nums text-foreground">{stats.activeCategoryCount}</p></div>
              <div><p className="text-[10px] text-muted">Active products</p><p className="mt-1 text-lg font-semibold tabular-nums text-foreground">{stats.activeProductCount}</p></div>
              <div className="col-span-2 sm:col-span-1"><p className="text-[10px] text-muted">Total orders</p><p className="mt-1 text-lg font-semibold tabular-nums text-foreground">{stats.orderCount}</p></div>
            </div>
          </div>
        </div>

        <div className="rounded-md border border-border-muted bg-surface p-5 sm:p-6">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Quick actions</h3>
            <p className="mt-1 text-xs text-muted">Jump straight into common tasks.</p>
          </div>
          <div className="mt-4 space-y-2.5">
            {shortcuts.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.label} href={item.href} className="group flex items-center gap-3 rounded-md border border-border-muted p-3 transition-colors hover:border-accent/50 hover:bg-primary-subtle/50">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background-secondary text-secondary transition-colors group-hover:bg-surface group-hover:text-primary"><Icon size={17} /></span>
                  <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-foreground">{item.label}</span><span className="mt-1 block text-[10px] text-muted">{item.description}</span></span>
                  <CirclePlus size={15} className="text-muted/40 transition-colors group-hover:text-primary" />
                </Link>
              );
            })}
          </div>
          <div className="mt-5 flex items-start gap-2 rounded-md border border-accent/45 bg-accent/10 p-3 text-[10px] leading-5 text-bronze">
            <Users size={14} className="mt-0.5 shrink-0" />
            Dashboard figures are live database counts. Revenue and operational analytics will be added with the order reporting workflow.
          </div>
        </div>
      </section>
    </div>
  );
}
