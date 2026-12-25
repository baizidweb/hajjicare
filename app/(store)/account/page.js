import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  MapPin,
  Package,
  PackageCheck,
  ShoppingBag,
  Star,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getCustomerOverview, getCustomerWishlist } from "@/services/customer/account";

export const metadata = { title: "Dashboard | HajjiCare" };

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function StatCard({ label, value, icon: Icon, href, tone }) {
  return (
    <Link href={href} className={"group flex min-h-[88px] items-center justify-between gap-2 overflow-hidden rounded-lg border border-store-border bg-gradient-to-br p-3 transition-transform duration-200 hover:-translate-y-0.5 sm:min-h-[94px] sm:p-3.5 " + tone.background}>
      <span className="min-w-0">
        <span className="block text-[23px] font-bold leading-none tracking-tight tabular-nums text-[#303030] sm:text-[25px]">{Number(value || 0).toLocaleString("en-BD")}</span>
        <span className="mt-1.5 block text-[10px] leading-4 text-[#656565] sm:text-[11px]">{label}</span>
      </span>
      <span className={"flex size-10 shrink-0 items-center justify-center rounded-full " + tone.icon}>
        <Icon size={20} strokeWidth={1.8} />
      </span>
    </Link>
  );
}

function SectionHeading({ title, href, action }) {
  return (
    <div className="flex min-h-10 items-center justify-between gap-3 rounded-md bg-[#303030] px-3 py-2 text-white">
      <h2 className="text-xs font-semibold sm:text-sm">{title}</h2>
      <Link href={href} className="inline-flex h-7 shrink-0 items-center rounded-sm bg-white px-2.5 text-[10px] font-semibold text-[#303030] transition-colors hover:bg-[#F0F0F0]">{action}</Link>
    </div>
  );
}

function orderStatusClass(status) {
  const styles = {
    pending: "text-amber-700",
    confirmed: "text-sky-700",
    processing: "text-indigo-700",
    shipped: "text-violet-700",
    delivered: "text-emerald-700",
    cancelled: "text-rose-600",
    refunded: "text-store-muted",
  };
  return styles[status] || "text-store-muted";
}

function RecentOrders({ orders }) {
  if (!orders.length) {
    return <p className="border-b border-store-border bg-white px-3 py-7 text-center text-[11px] text-store-muted">You haven't placed any orders yet.</p>;
  }

  return (
    <div className="divide-y divide-store-border bg-white">
      {orders.slice(0, 3).map((order) => (
        <div key={order._id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-3 py-3 sm:grid-cols-[minmax(0,1.5fr)_minmax(80px,0.7fr)_minmax(70px,0.55fr)_auto] sm:gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[#EAF3FF] text-[#2878F5]"><Package size={16} /></span>
            <span className="min-w-0">
              <Link href={"/account/orders/" + order.orderNumber} className="block truncate text-[11px] font-semibold text-store-foreground hover:text-store-primary">{order.orderNumber}</Link>
              <span className="mt-0.5 block text-[10px] text-store-muted">{order.createdAt ? new Date(order.createdAt).toLocaleString("en-BD", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "Date unavailable"}</span>
            </span>
          </div>
          <span className={"text-[10px] font-semibold capitalize " + orderStatusClass(order.status)}>{order.status}</span>
          <span className="text-[10px] text-store-muted">{order.items.reduce((sum, item) => sum + item.quantity, 0)} items · {formatPrice(order.total)}</span>
          <Link href={"/account/orders/" + order.orderNumber} className="col-start-2 row-start-1 inline-flex h-7 items-center rounded-sm bg-[#F3F3F3] px-2 text-[10px] font-semibold text-[#303030] hover:bg-[#E9E9E9] sm:col-auto sm:row-auto">Order details</Link>
        </div>
      ))}
    </div>
  );
}

export default async function AccountPage() {
  const user = await getCurrentUser();
  const [data, wishlist] = await Promise.all([
    getCustomerOverview(user._id),
    getCustomerWishlist(user._id),
  ]);
  const { stats, recentOrders } = data;

  const statCards = [
    { label: "Total orders", value: stats.totalOrders, icon: ShoppingBag, href: "/account/orders", tone: { background: "from-[#EAF5FF] to-[#F0EEFF]", icon: "bg-[#2878F5] text-white" } },
    { label: "Running orders", value: stats.activeOrders, icon: PackageCheck, href: "/account/orders", tone: { background: "from-[#EAF9F7] to-[#EAF3FF]", icon: "bg-[#F0B64B] text-white" } },
    { label: "Wishlist items", value: stats.wishlistCount, icon: Heart, href: "/account/wishlist", tone: { background: "from-[#FFF2F4] to-[#F7EEFF]", icon: "bg-[#F47727] text-white" } },
    { label: "Delivered orders", value: stats.deliveredOrders, icon: CheckCircle2, href: "/account/orders", tone: { background: "from-[#EFF9F0] to-[#EAF6FC]", icon: "bg-[#22A875] text-white" } },
    { label: "Product reviews", value: stats.reviewCount, icon: Star, href: "/account/reviews", tone: { background: "from-[#FFF8E9] to-[#F9EDFF]", icon: "bg-[#8B5CF6] text-white" } },
    { label: "Saved addresses", value: stats.addressCount, icon: MapPin, href: "/account/addresses", tone: { background: "from-[#EAF8FA] to-[#EEF1FF]", icon: "bg-[#0EA5A4] text-white" } },
  ];

  return (
    <div className="space-y-5">
      <section aria-label="Account statistics" className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {statCards.map((item) => <StatCard key={item.label} {...item} />)}
      </section>

      <section className="space-y-2">
        <SectionHeading title="Recent orders" href="/account/orders" action="All orders" />
        <RecentOrders orders={recentOrders} />
      </section>

      <section className="space-y-2">
        <SectionHeading title="Wishlist items" href="/account/wishlist" action="View more" />
        {wishlist.length ? (
          <div className="grid grid-cols-2 gap-2 border-b border-store-border bg-white p-2 sm:grid-cols-3">
            {wishlist.slice(0, 3).map((product) => (
              <Link key={product._id} href={"/product/" + product.slug} className="flex min-w-0 items-center gap-2 rounded-md border border-store-border p-2 transition-colors hover:border-store-primary/40">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11px] font-semibold text-store-foreground">{product.name}</span>
                  <span className="mt-1 block text-[10px] text-store-muted">{formatPrice(product.price)}</span>
                </span>
                <ArrowRight size={13} className="shrink-0 text-store-muted" />
              </Link>
            ))}
          </div>
        ) : (
          <p className="border-b border-store-border bg-white px-3 py-3 text-center text-[11px] text-store-muted">No products in your wishlist.</p>
        )}
      </section>
    </div>
  );
}
