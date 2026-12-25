import Link from "next/link";
import { ArrowRight, Heart, MapPin, Star } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getCustomerOverview } from "@/services/customer/account";
import AccountStats from "@/components/store/account/AccountStats";
import { OrderList } from "@/components/store/account/OrderList";
import ProductCard from "@/components/shared/ProductCard";

export const metadata = { title: "Dashboard" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  const data = await getCustomerOverview(user._id);
  const { stats, recentOrders, wishlistProducts } = data;

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6">
      <AccountStats stats={stats} />

      <section className="min-w-0 rounded-lg border border-store-border bg-white p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-store-foreground">Recent orders</h2>
            <p className="mt-1 text-[11px] text-store-muted">Your latest purchases at a glance.</p>
          </div>
          <Link href="/account/orders" className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-store-primary hover:underline">
            View all <ArrowRight size={13} />
          </Link>
        </div>
        <OrderList orders={recentOrders} compact />
      </section>

      <section className="min-w-0 rounded-lg border border-store-border bg-white p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-store-foreground">My wishlist</h2>
            <p className="mt-1 text-[11px] text-store-muted">Products you have saved for later.</p>
          </div>
          <Link href="/account/wishlist" className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-store-primary hover:underline">
            View all <ArrowRight size={13} />
          </Link>
        </div>
        {wishlistProducts.length ? (
          <div className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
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

      <section className="grid min-w-0 gap-3 sm:grid-cols-2">
        <Link href="/account/addresses" className="group flex min-w-0 items-center gap-3 rounded-lg border border-store-border bg-white p-4 transition-colors hover:border-store-primary/40">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-store-background text-store-primary">
            <MapPin size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold text-store-foreground">Saved addresses</span>
            <span className="mt-1 block text-[11px] text-store-muted">{stats.addressCount} saved delivery addresses</span>
          </span>
          <ArrowRight size={15} className="shrink-0 text-store-muted transition-transform group-hover:translate-x-0.5 group-hover:text-store-primary" />
        </Link>
        <Link href="/account/profile" className="group flex min-w-0 items-center gap-3 rounded-lg border border-store-border bg-white p-4 transition-colors hover:border-store-primary/40">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-store-background text-store-primary">
            <Star size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold text-store-foreground">Profile & preferences</span>
            <span className="mt-1 block text-[11px] text-store-muted">Keep your contact details up to date</span>
          </span>
          <ArrowRight size={15} className="shrink-0 text-store-muted transition-transform group-hover:translate-x-0.5 group-hover:text-store-primary" />
        </Link>
      </section>
    </div>
  );
}
