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
import ProductCard from "@/components/shared/ProductCard";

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
  const { stats, recentOrders, wishlistProducts } = data;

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

        <section className="rounded-lg border border-store-border bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div><h2 className="text-sm font-semibold text-store-foreground">My wishlist</h2><p className="mt-1 text-[11px] text-store-muted">Products you have saved for later.</p></div>
            <Link href="/account/wishlist" className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-store-primary hover:underline">View all <ArrowRight size={13} /></Link>
          </div>
          {wishlistProducts.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {wishlistProducts.map((product) => <ProductCard key={product._id} product={product} />)}
            </div>
          ) : (
            <div className="rounded-md border border-dashed border-store-border px-4 py-8 text-center">
              <Heart className="mx-auto text-store-muted" size={22} />
              <p className="mt-2 text-xs font-semibold text-store-foreground">Your wishlist is empty</p>
              <p className="mt-1 text-[11px] text-store-muted">Save products you love and they will appear here.</p>
              <Link href="/shop" className="mt-3 inline-flex text-xs font-semibold text-store-primary hover:underline">Explore products</Link>
            </div>
          )}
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
