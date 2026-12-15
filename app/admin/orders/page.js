import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import { updateOrderStatusAction } from "@/app/actions/adminActions";
export default async function AdminOrdersPage() {
  await connectDB();
  const orders = await Order.find({})
    .sort({ createdAt: -1 })
    .limit(200)
    .populate("user", "name email")
    .lean();
  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <h1 className="text-2xl font-semibold">Orders</h1>
      <p className="mt-1 text-sm text-slate-500">Latest 200 orders.</p>
      <div className="mt-6 space-y-3">
        {orders.map((o) => (
          <article
            key={o._id.toString()}
            className="rounded-lg border bg-white p-4"
          >
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <strong>{o.orderNumber}</strong>
                <p className="mt-1 text-xs text-slate-500">
                  {o.user?.name || "Deleted user"} · {o.user?.email || ""} · ৳
                  {o.total}
                </p>
              </div>
              <span className="text-sm capitalize">{o.status}</span>
            </div>
            <form
              action={updateOrderStatusAction}
              className="mt-4 flex flex-wrap gap-2"
            >
              <input type="hidden" name="orderId" value={o._id.toString()} />
              <select
                name="status"
                defaultValue={o.status}
                className="rounded-lg border px-3 py-2 text-sm"
              >
                {[
                  "pending",
                  "confirmed",
                  "processing",
                  "shipped",
                  "delivered",
                  "cancelled",
                ].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                name="note"
                placeholder="Internal note (optional)"
                className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm"
              />
              <button className="rounded-lg bg-[var(--admin-primary)] px-4 py-2 text-sm font-medium text-white">
                Update status
              </button>
            </form>
          </article>
        ))}
      </div>
    </main>
  );
}
