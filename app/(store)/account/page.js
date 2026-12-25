import Link from "next/link";
import { ArrowRight, CheckCircle2, Heart, MapPin, PackageCheck, ShoppingBag, Star } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getCustomerOverview } from "@/services/customer/account";
import { OrderList } from "@/components/store/account/OrderList";

export const metadata = { title: "My account | HajjiCare" };

function StatCard({ label, value, icon: Icon, href, hint }) {
  return (
    <Link href={href} className="group rounded-lg border border-store-border bg-white p-4 transition-colors hover:border-store-primary/40 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex size-9 items-center justify-center rounded-md bg-store-background text-store-primary"><Icon size={18} /></span>
        <ArrowRight size={15} className="text-store-muted transition-transform group-hover:translate-x-0.5 group-hover:text-store-primary" />
      </div>
      <p className="mt-4 text-2xl font-bold tabular-nums tracking-tight text-store-foreground">{value}</p>
      <p className="mt-1 text-xs font-semibold text-store-text-secondary">{label}</p>
      <p className="mt-1 text-[10px] text-store-muted">{hint}</p>
    </Link>
  );
}

export default async function AccountPage() {
  const user = await getCurrentUser();
  const data = await getCustomerOverview(user._id);
  const { stats, recentOrders } = data;

  return (
    <div className="space-y-5">
      <section className="rounded-lg bg-store-primary px-5 py-5 text-white sm:px-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/65">Your HajjiCare journey</p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight">Assalamu Alaikum, {data.customer.name || "dear customer"}.</h2>
        <p className="mt-1 max-w-xl text-xs leading-5 text-white/75">Manage your purchases, delivery details and product experiences from one place.</p>
        <Link href="/shop" className="mt-4 inline-flex h-9 items-center gap-2 rounded-md bg-white px-4 text-xs font-semibold text-store-primary transition-colors hover:bg-white/90">Explore products <ArrowRight size={14} /></Link>
      </section>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        <StatCard label="Total orders" value={stats.totalOrders} icon={ShoppingBag} href="/account/orders" hint="All your purchases" />
        <StatCard label="In progress" value={stats.activeOrders} icon={PackageCheck} href="/account/orders" hint="Orders being prepared or delivered" />
        <StatCard label="Delivered" value={stats.deliveredOrders} icon={CheckCircle2} href="/account/orders" hint="Successfully completed orders" />
        <StatCard label="Wishlist" value={stats.wishlistCount} icon={Heart} href="/account/wishlist" hint="Products saved for later" />
        <StatCard label="Reviews" value={stats.reviewCount} icon={Star} href="/account/reviews" hint="Your product feedback" />
      </section>

      <section className="rounded-lg border border-store-border bg-white p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-store-foreground">Recent orders</h2>
            <p className="mt-1 text-[11px] text-store-muted">Your latest purchases and their current status.</p>
          </div>
          <Link href="/account/orders" className="shrink-0 text-xs font-semibold text-store-primary hover:underline">View all</Link>
        </div>
        <OrderList orders={recentOrders} compact />
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Link href="/account/addresses" className="flex items-center gap-3 rounded-lg border border-store-border bg-white p-4 transition-colors hover:border-store-primary/40">
          <span className="inline-flex size-10 items-center justify-center rounded-md bg-store-background text-store-primary"><MapPin size={18} /></span>
          <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-store-foreground">Saved addresses</span><span className="mt-1 block text-[11px] text-store-muted">{stats.addressCount} saved delivery addresses</span></span>
          <ArrowRight size={15} className="text-store-muted" />
        </Link>
        <Link href="/account/profile" className="flex items-center gap-3 rounded-lg border border-store-border bg-white p-4 transition-colors hover:border-store-primary/40">
          <span className="inline-flex size-10 items-center justify-center rounded-md bg-store-background text-store-primary"><Star size={18} /></span>
          <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-store-foreground">Profile & preferences</span><span className="mt-1 block text-[11px] text-store-muted">Keep your contact details up to date</span></span>
          <ArrowRight size={15} className="text-store-muted" />
        </Link>
      </section>
    </div>
  );
}
