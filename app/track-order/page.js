import { headers } from "next/headers";

import StorefrontShell from "@/components/storefront/StorefrontShell";
import { getClientIp } from "@/lib/request-ip";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import { consumeRateLimit } from "@/services/rateLimitService";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Track Order | HajjiCare",
  description: "Check the status of your HajjiCare order.",
  robots: { index: false, follow: false },
};

export default async function TrackOrderPage({ searchParams }) {
  const params = await searchParams;
  const orderNumber = String(params?.order || "").trim().toUpperCase();
  const phoneInput = String(params?.phone || "").trim();
  const phone = phoneInput.replace(/[\\s-]/g, "");

  let order = null;
  let rateLimited = false;

  if (orderNumber && phone) {
    const requestHeaders = await headers();
    const rateLimit = await consumeRateLimit({
      scope: "public:track-order",
      identifier: getClientIp(requestHeaders),
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });

    if (!rateLimit.allowed) {
      rateLimited = true;
    } else {
      await connectDB();
      order = await Order.findOne({
        orderNumber,
        "shippingAddress.phone": phone,
      })
        .select(
          "orderNumber status createdAt trackingCode statusHistory.status statusHistory.changedAt"
        )
        .lean();
    }
  }

  return (
    <StorefrontShell>
      <main className="store-container min-h-[60vh] py-12">
        <div className="mx-auto max-w-xl">
          <h1 className="text-3xl font-semibold">Track your order</h1>
          <p className="mt-2 text-sm text-neutral-500">
            Enter your order number and the phone number used at checkout.
          </p>

          <form method="get" className="mt-6 space-y-3 rounded-lg border p-5">
            <label className="block text-sm">
              Order number
              <input
                required
                name="order"
                defaultValue={orderNumber}
                placeholder="HC-..."
                autoComplete="off"
                className="mt-2 w-full rounded-lg border px-3 py-3"
              />
            </label>

            <label className="block text-sm">
              Phone number
              <input
                required
                name="phone"
                type="tel"
                autoComplete="tel"
                defaultValue={phoneInput}
                className="mt-2 w-full rounded-lg border px-3 py-3"
              />
            </label>

            <button
              type="submit"
              className="w-full cursor-pointer rounded-lg bg-[var(--store-primary)] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Find order
            </button>
          </form>

          {rateLimited && (
            <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-4 text-sm text-rose-700">
              Too many tracking attempts. Please wait 15 minutes and try again.
            </p>
          )}

          {orderNumber && phone && !order && !rateLimited && (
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
                <p className="mt-3 text-sm">
                  Tracking code: {order.trackingCode}
                </p>
              )}

              <ol className="mt-5 space-y-3">
                {(order.statusHistory || []).map((event, index) => (
                  <li
                    key={index}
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
