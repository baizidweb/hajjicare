import {
  ArrowUpRight,
  Boxes,
  CirclePlus,
  ClipboardList,
  Package,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";

const shortcuts = [
  {
    label: "Add a product",
    description: "Create a new item in your catalog.",
    href: "/admin/products",
    icon: Package,
  },
  {
    label: "Manage categories",
    description: "Organize your store navigation.",
    href: "/admin/categories",
    icon: Boxes,
  },
  {
    label: "Review orders",
    description: "Keep track of customer purchases.",
    href: "/admin/orders",
    icon: ShoppingBag,
  },
];

const overview = [
  { label: "Total revenue", value: "—", note: "Revenue data will appear here", icon: ArrowUpRight },
  { label: "Orders", value: "—", note: "Order activity will appear here", icon: ClipboardList },
  { label: "Products", value: "—", note: "Catalog data will appear here", icon: Package },
  { label: "Inventory", value: "—", note: "Stock overview will appear here", icon: Boxes },
];

export default function AdminDashboardPage() {
  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4F46E5]">Workspace overview</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">Good to see you.</h2>
          <p className="mt-1.5 text-sm leading-6 text-slate-500">Your HajjiCare store workspace is ready. Choose a section to get started.</p>
        </div>
        <Link
          href="/"
          target="_blank"
          className="inline-flex h-10 w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#4F46E5]"
        >
          View storefront
          <ArrowUpRight className="size-3.5" />
        </Link>
      </section>

      <section className="mt-7 grid gap-4 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Store overview">
        {overview.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.label} className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">{item.label}</p>
                <span className="flex size-9 items-center justify-center rounded-lg bg-indigo-50 text-[#4F46E5]">
                  <Icon className="size-[17px]" strokeWidth={1.8} />
                </span>
              </div>
              <p className="mt-4 text-[27px] font-semibold tracking-tight text-slate-800">{item.value}</p>
              <p className="mt-1 text-[11px] text-slate-400">{item.note}</p>
            </article>
          );
        })}
      </section>

      <section className="mt-8 grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Store activity</h3>
              <p className="mt-1 text-xs text-slate-400">Your latest store updates will appear here.</p>
            </div>
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-500">Overview</span>
          </div>
          <div className="mt-6 flex min-h-[190px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-5 text-center">
            <span className="flex size-11 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm ring-1 ring-slate-200/70">
              <ClipboardList className="size-5" strokeWidth={1.7} />
            </span>
            <p className="mt-3 text-xs font-semibold text-slate-600">No activity to show yet</p>
            <p className="mt-1 max-w-xs text-[11px] leading-5 text-slate-400">Once your store starts receiving updates, they will be listed in this space.</p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-6">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Quick actions</h3>
            <p className="mt-1 text-xs text-slate-400">Jump straight into common tasks.</p>
          </div>
          <div className="mt-5 space-y-2.5">
            {shortcuts.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="group flex items-center gap-3 rounded-lg border border-slate-100 p-3 transition-all duration-200 hover:border-indigo-100 hover:bg-indigo-50/60"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition-colors group-hover:bg-white group-hover:text-[#4F46E5]">
                    <Icon className="size-[18px]" strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-slate-700">{item.label}</span>
                    <span className="mt-1 block text-[11px] text-slate-400">{item.description}</span>
                  </span>
                  <CirclePlus className="size-4 shrink-0 text-slate-300 transition-colors group-hover:text-[#4F46E5]" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
