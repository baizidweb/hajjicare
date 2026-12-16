import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { adjustInventoryAction } from "@/app/actions/adminActions";
import { requireRole } from "@/lib/auth";
export default async function AdminInventoryPage() {
  const user = await requireRole(["admin", "manager", "staff"]);
  await connectDB();
  const products = await Product.find({ status: { $ne: "archived" } })
    .sort({ "stock.quantity": 1 })
    .limit(250)
    .select("name sku stock status")
    .lean();
  const low = products.filter(
    (p) => (p.stock?.quantity || 0) <= (p.stock?.lowStockThreshold ?? 5),
  );
  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <h1 className="text-2xl font-semibold">Inventory</h1>
      <p className="mt-1 text-sm text-slate-500">
        {low.length} products at or below their low-stock threshold.
      </p>
      <div className="mt-6 overflow-x-auto rounded-lg border bg-white">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              {[
                "Product",
                "SKU",
                "Available",
                "Threshold",
                "Status",
                "Adjust stock",
              ].map((v) => (
                <th key={v} className="px-4 py-3">
                  {v}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id.toString()} className="border-t">
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3">{p.sku}</td>
                <td className="px-4 py-3">{p.stock?.quantity || 0}</td>
                <td className="px-4 py-3">{p.stock?.lowStockThreshold ?? 5}</td>
                <td className="px-4 py-3">
                  {(p.stock?.quantity || 0) <= (p.stock?.lowStockThreshold ?? 5)
                    ? "Low stock"
                    : "In stock"}
                </td>
                <td className="px-4 py-3">
                  {user.role === "staff" ? (
                    <span className="text-xs text-slate-500">View only</span>
                  ) : (
                    <form
                      action={adjustInventoryAction}
                      className="flex flex-wrap gap-2"
                    >
                      <input
                        type="hidden"
                        name="productId"
                        value={p._id.toString()}
                      />
                      <input
                        name="delta"
                        type="number"
                        required
                        step="1"
                        placeholder="+/- qty"
                        className="w-20 rounded-lg border px-2 py-1.5"
                      />
                      <input
                        name="reason"
                        placeholder="Reason"
                        className="w-28 rounded-lg border px-2 py-1.5"
                      />
                      <button className="text-xs font-semibold text-indigo-700">
                        Save
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
