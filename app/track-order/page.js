import StorefrontShell from "@/components/storefront/StorefrontShell";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
export const metadata = {
  title: "Track Order | HajjiCare",
  description: "Check the status of your HajjiCare order.",
};
export default async function TrackOrderPage({ searchParams }) {
  const params = await searchParams;
  const orderNumber = String(params?.order || "")
    .trim()
    .toUpperCase();
  const phone = String(params?.phone || "")
    .trim()
    .replace(/[\s-]/g, "");
  const normalizedPhone = phone;
  let order = null;
  if (orderNumber && phone) {
    await connectDB();
    order = await Order.findOne({
      orderNumber,
      "shippingAddress.phone": normalizedPhone,
    })
      .select(
        "orderNumber status createdAt trackingCode statusHistory.status statusHistory.changedAt",
      )
      .lean();
  }
  return (
    <StorefrontShell>
      <main className="store-container min-h-[60vh] py-12">
        <div className="mx-auto max-w-xl">
          <h1 className="text-3xl font-semibold">Track your order</h1>
          <p className="mt-2 text-sm text-neutral-500">
            Enter your order number and the phone number used at checkout.
          </p>
          <form className="mt-6 space-y-3 rounded-lg border p-5">
            <label className="block text-sm">
              Order number
              <input
                required
                name="order"
                defaultValue={orderNumber}
                placeholder="HC-..."
                className="mt-2 w-full rounded-lg border px-3 py-3"
              />
            </label>
            <label className="block text-sm">
              Phone number
              <input
                required
                name="phone"
                defaultValue={String(params?.phone || "").trim()}
                className="mt-2 w-full rounded-lg border px-3 py-3"
              />
            </label>
            <button className="w-full rounded-lg bg-[var(--store-primary)] px-4 py-3 text-sm font-semibold text-white">
              Find order
            </button>
          </form>
          {orderNumber && phone && !order && (
            <p className="mt-4 rounded-lg bg-rose-50 p-4 text-sm text-rose-700">
              No matching order was found. Check the details and try again.
            </p>
          )}
          {order && (
            <section className="mt-5 rounded-lg border p-5">
              <p className="text-xs text-neutral-500">{order.orderNumber}</p>
              <h2 className="mt-1 text-xl font-semibold capitalize">
                {order.status}
              </h2>
              <p className="mt-2 text-sm text-neutral-500">
                Placed {new Date(order.createdAt).toLocaleDateString("en-BD")}
              </p>
              {order.trackingCode && (
                <p className="mt-3 text-md">
                  Tracking code: {order.trackingCode}
                </p>
              )}
              <ol className="mt-5 space-y-3">
                {(order.statusHistory || []).map((event, i) => (
                  <li
                    key={i}
                    className="border-l-2 border-[var(--store-primary)] pl-3"
                  >
                    <p className="text-sm font-medium capitalize">
                      {event.status}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {new Date(event.changedAt).toLocaleString("en-BD")}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      </main>
    </StorefrontShell>
  );
}
