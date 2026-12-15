import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
import { requireRole } from "@/lib/auth";
export default async function AdminPage() {
  const user = await requireRole(["admin", "manager", "staff"]);
  await connectDB();
  const [orders, revenue, products, customers, recent] = await Promise.all([
    Order.countDocuments(),
    user.role === "staff"
      ? Promise.resolve([])
      : Order.aggregate([
          { $match: { status: { $ne: "cancelled" } } },
          { $group: { _id: null, total: { $sum: "$total" } } },
        ]),
    user.role === "staff"
      ? Promise.resolve(0)
      : Product.countDocuments({ status: "active" }),
    user.role === "staff"
      ? Promise.resolve(0)
      : User.countDocuments({ role: "user" }),
    Order.find({})
      .sort({ createdAt: -1 })
      .limit(6)
      .select("orderNumber total status createdAt")
      .lean(),
  ]);
  const stats =
    user.role === "staff"
      ? [["Orders", orders]]
      : [
          ["Orders", orders],
          [
            "Order value",
            `৳${(revenue[0]?.total || 0).toLocaleString("en-BD")}`,
          ],
          ["Active products", products],
          ["Customers", customers],
        ];
  const links =
    user.role === "staff"
      ? [
          ["Orders", "/admin/orders"],
          ["Inventory", "/admin/inventory"],
        ]
      : [
          ["Products", "/admin/products"],
          ["Categories", "/admin/categories"],
          ["Orders", "/admin/orders"],
          ["Inventory", "/admin/inventory"],
          ["Customers", "/admin/customers"],
          ["Reviews", "/admin/reviews"],
          ["Marketing", "/admin/marketing"],
          ["Reports", "/admin/reports"],
          ["Settings", "/admin/settings"],
        ];
  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <p className="text-xs font-semibold tracking-widest text-[var(--admin-primary)]">
        HAJJICARE CONTROL PANEL
      </p>
      <h1 className="mt-2 text-2xl font-semibold">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value]) => (
          <div
            key={label}
            className="rounded-lg border border-slate-200 bg-white p-5"
          >
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <section>
          <h2 className="font-semibold">Recent orders</h2>
          <div className="mt-3 overflow-x-auto rounded-lg border bg-white">
            <table className="w-full min-w-[500px] text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {["Order", "Date", "Total", "Status"].map((v) => (
                    <th key={v} className="px-4 py-3">
                      {v}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recent.map((o) => (
                  <tr key={o._id.toString()} className="border-t">
                    <td className="px-4 py-3 font-medium">{o.orderNumber}</td>
                    <td className="px-4 py-3">
                      {new Date(o.createdAt).toLocaleDateString("en-BD")}
                    </td>
                    <td className="px-4 py-3">৳{o.total}</td>
                    <td className="px-4 py-3 capitalize">{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <aside>
          <h2 className="font-semibold">Manage store</h2>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {links.map(([name, href]) => (
              <Link
                key={href}
                href={href}
                className="rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm hover:border-[var(--admin-primary)]"
              >
                {name}
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}
