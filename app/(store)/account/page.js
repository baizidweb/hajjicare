import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  MapPin,
  PackageCheck,
  ShoppingBag,
  Star,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getCustomerOverview } from "@/services/customer/account";
import { OrderList } from "@/components/store/account/OrderList";

export const metadata = { title: "Overview" };

function StatCard({ label, value, icon: Icon, href, hint, tone }) {
  return (
    <Link
      href={href}
      className="group relative isolate overflow-hidden rounded-lg border border-store-border bg-white p-4 transition-colors duration-200 hover:border-store-primary/40 sm:p-5"
    >
      <span
        className={
          "absolute -right-5 -top-6 -z-10 size-24 rounded-full opacity-60 transition-transform duration-300 group-hover:scale-125 " +
          tone.orb
        }
      />
      <div className="flex items-start justify-between gap-3">
        <span
          className={
            "flex size-10 items-center justify-center rounded-md " + tone.icon
          }
        >
          <Icon size={19} strokeWidth={1.8} />
        </span>
        <span className="flex size-7 items-center justify-center rounded-full border border-store-border text-store-muted transition-colors group-hover:border-store-primary/30 group-hover:text-store-primary">
          <ArrowRight size={14} />
        </span>
      </div>
      <p className="mt-5 text-[27px] font-semibold leading-none tracking-tight tabular-nums text-store-foreground sm:text-[30px]">
        {Number(value || 0).toLocaleString()}
      </p>
      <p className="mt-2 text-xs font-semibold text-store-text-secondary">
        {label}
      </p>
      <p className="mt-1 text-[10px] leading-4 text-store-muted">{hint}</p>
      <span
        className={
          "absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100 " +
          tone.bar
        }
      />
    </Link>
  );
}

export default async function AccountPage() {
  const user = await getCurrentUser();
  const data = await getCustomerOverview(user._id);
  const { stats, recentOrders } = data;

  const statCards = [
    {
      label: "Total orders",
      value: stats.totalOrders,
      icon: ShoppingBag,
      href: "/account/orders",
      hint: "Your complete purchase history",
      tone: {
        icon: "bg-[#E8F0EB] text-[#0B5B3B]",
        orb: "bg-[#E8F0EB]",
        bar: "bg-[#0B5B3B]",
      },
    },
    {
      label: "In progress",
      value: stats.activeOrders,
      icon: PackageCheck,
      href: "/account/orders",
      hint: "Being prepared or delivered",
      tone: {
        icon: "bg-[#EAF2F8] text-[#34749A]",
        orb: "bg-[#EAF2F8]",
        bar: "bg-[#34749A]",
      },
    },
    {
      label: "Delivered",
      value: stats.deliveredOrders,
      icon: CheckCircle2,
      href: "/account/orders",
      hint: "Successfully completed orders",
      tone: {
        icon: "bg-[#E9F4ED] text-[#26804C]",
        orb: "bg-[#E9F4ED]",
        bar: "bg-[#26804C]",
      },
    },
    {
      label: "Wishlist",
      value: stats.wishlistCount,
      icon: Heart,
      href: "/account/wishlist",
      hint: "Saved for your next visit",
      tone: {
        icon: "bg-[#F8EDF0] text-[#B45B75]",
        orb: "bg-[#F8EDF0]",
        bar: "bg-[#B45B75]",
      },
    },
    {
      label: "Reviews",
      value: stats.reviewCount,
      icon: Star,
      href: "/account/reviews",
      hint: "Your product experiences",
      tone: {
        icon: "bg-[#F7F0E2] text-[#9B7738]",
        orb: "bg-[#F7F0E2]",
        bar: "bg-[#9B7738]",
      },
    },
  ];

  return (
    <div>
      <section className="relative isolate min-h-[270px] overflow-hidden bg-gradient-to-br from-[#082F23] via-[#0B5B3B] to-[#16734D] px-5 pb-8 pt-20 text-white sm:min-h-[290px] sm:px-8 sm:pb-10 sm:pt-10 lg:px-10 xl:px-12">
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,0.22)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.22)_1px,transparent_1px)] [background-size:34px_34px]" />
        <div className="pointer-events-none absolute -right-16 -top-28 -z-10 size-72 rotate-12 rounded-[2rem] border-[28px] border-white/[0.08] sm:size-[26rem]" />
        <div className="pointer-events-none absolute right-[18%] top-1/2 -z-10 size-36 -translate-y-1/2 rotate-45 rounded-2xl border border-[#C8A96B]/30 bg-white/[0.035] sm:size-48" />
        <div className="pointer-events-none absolute -bottom-24 right-[38%] -z-10 size-48 -rotate-12 rounded-full border-[18px] border-white/[0.045]" />
        <div className="pointer-events-none absolute bottom-6 right-8 hidden size-3 rotate-45 bg-[#C8A96B]/80 sm:block" />
        <div className="relative mx-auto flex w-full max-w-none flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.08] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-[#E7D4A9]">
              <span className="size-1.5 rounded-full bg-[#D8BD80]" /> Customer
              dashboard
            </span>
            <h1 className="mt-4 text-[25px] font-semibold leading-tight tracking-tight sm:text-3xl lg:text-[34px]">
              Your HajjiCare, all in one place.
            </h1>
            <p className="mt-2 max-w-xl text-xs leading-6 text-white/70 sm:text-sm">
              Keep track of your orders, manage delivery details and revisit the
              products you love.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              href="/account/orders"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-white px-4 text-xs font-semibold text-[#0B5B3B] transition-colors hover:bg-[#F7F8F5]"
            >
              View orders <ArrowRight size={14} />
            </Link>
            <Link
              href="/shop"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-white/25 bg-white/[0.08] px-4 text-xs font-semibold text-white transition-colors hover:bg-white/[0.15]"
            >
              Explore shop <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-none space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8">
        <section
          aria-label="Account statistics"
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-5"
        >
          {statCards.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </section>

        <section className="rounded-lg border border-store-border bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-store-foreground">
                Recent orders
              </h2>
              <p className="mt-1 text-[11px] text-store-muted">
                Your latest purchases and their current status.
              </p>
            </div>
            <Link
              href="/account/orders"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-store-primary hover:underline"
            >
              View all <ArrowRight size={13} />
            </Link>
          </div>
          <OrderList orders={recentOrders} compact />
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          <Link
            href="/account/addresses"
            className="group flex items-center gap-3 rounded-lg border border-store-border bg-white p-4 transition-colors hover:border-store-primary/40"
          >
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-[#E8F0EB] text-[#0B5B3B]">
              <MapPin size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-store-foreground">
                Saved addresses
              </span>
              <span className="mt-1 block text-[11px] text-store-muted">
                {stats.addressCount} saved delivery addresses
              </span>
            </span>
            <ArrowRight
              size={15}
              className="text-store-muted transition-transform group-hover:translate-x-0.5 group-hover:text-store-primary"
            />
          </Link>
          <Link
            href="/account/profile"
            className="group flex items-center gap-3 rounded-lg border border-store-border bg-white p-4 transition-colors hover:border-store-primary/40"
          >
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-[#F7F0E2] text-[#9B7738]">
              <Star size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-store-foreground">
                Profile & preferences
              </span>
              <span className="mt-1 block text-[11px] text-store-muted">
                Keep your contact details up to date
              </span>
            </span>
            <ArrowRight
              size={15}
              className="text-store-muted transition-transform group-hover:translate-x-0.5 group-hover:text-store-primary"
            />
          </Link>
        </section>
      </div>
    </div>
  );
}
