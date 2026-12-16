import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/auth";
import Order from "@/models/Order";
import { updateOrderStatusAction } from "@/app/actions/adminActions";

export const metadata = {
  title: "Orders | HajjiCare Admin",
  robots: { index: false, follow: false },
};

const nextStatuses = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export default async function AdminOrdersPage() {
  await requireRole(["admin", "manager", "staff"]);
  await connectDB();

  const orders = await Order.find({})
    .sort({ createdAt: -1 })
    .limit(100)
    .select("orderNumber items shippingAddress total paymentMethod paymentStatus status createdAt")
    .lean();

  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Orders</h1>
          <p className="mt-1 text-sm text-slate-500">Review recent orders and update their fulfilment status.</p>
        </div>
        <p className="text-sm text-slate-500">{orders.length} latest records</p>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              {["Order", "Customer", "Items", "Total", "Payment", "Status", "Update"].map((label) => (
                <th key={label} className="px-4 py-3 font-medium">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const transitions = nextStatuses[order.status] || [];
              return (
                <tr key={order._id.toString()} className="border-t border-slate-100 align-top">
                  <td className="px-4 py-4">
                    <p className="font-semibold">{order.orderNumber}</p>
                    <p className="mt-1 text-xs text-slate-500">{new Date(order.createdAt).toLocaleDateString("en-BD")}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-medium">{order.shippingAddress?.fullName || "—"}</p>
                    <p className="mt-1 text-xs text-slate-500">{order.shippingAddress?.phone || "—"}</p>
                  </td>
                  <td className="px-4 py-4">{order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0}</td>
                  <td className="px-4 py-4 font-medium">৳{order.total}</td>
                  <td className="px-4 py-4">
                    <p className="uppercase">{order.paymentMethod}</p>
                    <p className="mt-1 text-xs capitalize text-slate-500">{order.paymentStatus}</p>
                  </td>
                  <td className="px-4 py-4 capitalize">{order.status}</td>
                  <td className="px-4 py-4">
                    {transitions.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {transitions.map((status) => (
                          <form key={status} action={updateOrderStatusAction}>
                            <input type="hidden" name="orderId" value={order._id.toString()} />
                            <input type="hidden" name="status" value={status} />
                            <button className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium capitalize text-slate-700 transition-colors hover:border-[var(--admin-primary)] hover:text-[var(--admin-primary)]">
                              {status}
                            </button>
                          </form>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">No further updates</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {orders.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-500">No orders found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
