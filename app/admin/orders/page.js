import OrderActions from "@/components/admin/orders/OrderActions";
import { getAdminOrders } from "@/services/admin/order-admin-service";

export const metadata = { title: "Orders | HajjiCare" };

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(Number(value) || 0);
}

function formatDate(value) {
  return value ? new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "—";
}

export default async function OrdersPage() {
  const orders = await getAdminOrders();

  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <div className="mb-4">
        <h1 className="text-xl font-semibold tracking-tight text-store-foreground">Orders</h1>
        <p className="mt-1 text-xs text-store-muted">Review customer orders and release reserved stock when an order is cancelled.</p>
      </div>
      <section className="overflow-hidden rounded-md border border-store-border bg-white">
        <div className="flex items-center justify-between border-b border-store-border-muted px-4 py-3">
          <div><h2 className="text-sm font-semibold text-store-foreground">Recent orders</h2><p className="mt-0.5 text-[10px] text-store-muted">{orders.length} orders shown</p></div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-xs">
            <thead className="bg-store-surface-muted text-[10px] uppercase tracking-wide text-store-muted">
              <tr><th className="px-4 py-3">Order</th><th className="px-3 py-3">Customer</th><th className="px-3 py-3">Items</th><th className="px-3 py-3 text-right">Total</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Reservation</th><th className="px-4 py-3 text-right">Action</th></tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} className="border-t border-store-border-muted align-top">
                  <td className="px-4 py-3"><p className="font-semibold text-store-foreground">{order.orderNumber}</p><p className="mt-1 text-[10px] text-store-muted">{formatDate(order.createdAt)}</p></td>
                  <td className="px-3 py-3"><p className="font-medium text-store-foreground">{order.customer.name}</p><p className="mt-1 text-[10px] text-store-muted">{order.customer.phone}</p></td>
                  <td className="max-w-[260px] px-3 py-3"><p className="line-clamp-2 text-store-text-secondary">{order.items.map((item) => item.name + " × " + item.quantity).join(", ")}</p></td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums text-store-foreground">{formatPrice(order.total)}</td>
                  <td className="px-3 py-3"><span className="inline-flex rounded-sm bg-store-background px-2 py-1 text-[10px] font-semibold capitalize text-store-text-secondary">{order.status}</span><p className="mt-1 text-[10px] text-store-muted">{order.paymentMethod?.toUpperCase()} · {order.paymentStatus}</p></td>
                  <td className="px-3 py-3 text-[10px] capitalize text-store-text-secondary">{order.reservationStatus || "legacy"}</td>
                  <td className="px-4 py-3 text-right"><OrderActions orderId={order._id} status={order.status} /></td>
                </tr>
              ))}
              {!orders.length && <tr><td colSpan="7" className="px-4 py-12 text-center text-xs text-store-muted">No orders have been placed yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
