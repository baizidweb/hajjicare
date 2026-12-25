import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getCustomerOrders } from "@/services/customer/account";
import { OrderList } from "@/components/store/account/OrderList";

export const metadata = { title: "My orders | HajjiCare" };

export default async function OrdersPage({ searchParams }) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page) || 1);
  const result = await getCustomerOrders(user._id, page);

  return (
    <div className="min-w-0 space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-store-foreground">My orders</h2>
        <p className="mt-1 text-xs text-store-muted">View your order history, payment totals and order status.</p>
      </div>
      <section className="min-w-0 rounded-lg border border-store-border bg-white p-3 sm:p-4">
        <OrderList orders={result.items} />
      </section>
      {result.pagination.pages > 1 ? (
        <nav aria-label="Order pages" className="flex items-center justify-between rounded-lg border border-store-border bg-white px-4 py-3">
          <Link aria-disabled={page <= 1} href={page <= 1 ? "/account/orders" : "/account/orders?page=" + (page - 1)} className={"inline-flex h-8 items-center gap-1 text-xs font-semibold " + (page <= 1 ? "pointer-events-none text-store-muted/50" : "text-store-primary hover:underline")}><ChevronLeft size={14} /> Previous</Link>
          <span className="text-[11px] tabular-nums text-store-muted">Page {result.pagination.page} of {result.pagination.pages}</span>
          <Link aria-disabled={page >= result.pagination.pages} href={page >= result.pagination.pages ? "/account/orders?page=" + result.pagination.pages : "/account/orders?page=" + (page + 1)} className={"inline-flex h-8 items-center gap-1 text-xs font-semibold " + (page >= result.pagination.pages ? "pointer-events-none text-store-muted/50" : "text-store-primary hover:underline")}>Next <ChevronRight size={14} /></Link>
        </nav>
      ) : null}
    </div>
  );
}
