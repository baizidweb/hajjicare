import { connectDB } from "@/lib/mongodb";
import Coupon from "@/models/Coupon";
import { createCouponAction } from "@/app/actions/adminActions";
import { requireRole } from "@/lib/auth";
export default async function AdminMarketingPage() {
  await requireRole(["admin", "manager"]);
  await connectDB();
  const coupons = await Coupon.find({}).sort({ createdAt: -1 }).lean();
  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <h1 className="text-2xl font-semibold">Marketing & coupons</h1>
      <form
        action={createCouponAction}
        className="mt-5 grid gap-3 rounded-lg border bg-white p-4 sm:grid-cols-3"
      >
        <input
          required
          name="code"
          placeholder="Coupon code"
          className="rounded-lg border px-3 py-2.5 text-sm"
        />
        <select name="type" className="rounded-lg border px-3 py-2.5 text-sm">
          <option value="percentage">Percentage</option>
          <option value="fixed">Fixed BDT</option>
        </select>
        <input
          required
          name="value"
          type="number"
          min="0.01"
          step="0.01"
          placeholder="Value"
          className="rounded-lg border px-3 py-2.5 text-sm"
        />
        <input
          name="minOrder"
          type="number"
          min="0"
          placeholder="Minimum order"
          className="rounded-lg border px-3 py-2.5 text-sm"
        />
        <input
          name="maxDiscount"
          type="number"
          min="0"
          placeholder="Maximum discount"
          className="rounded-lg border px-3 py-2.5 text-sm"
        />
        <input
          name="usageLimit"
          type="number"
          min="1"
          placeholder="Usage limit"
          className="rounded-lg border px-3 py-2.5 text-sm"
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isActive" defaultChecked /> Active
        </label>
        <button className="rounded-lg bg-[var(--admin-primary)] px-4 py-2.5 text-sm font-semibold text-white sm:col-span-2">
          Create coupon
        </button>
      </form>
      <div className="mt-6 overflow-x-auto rounded-lg border bg-white">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              {["Code", "Type", "Value", "Used", "Status", "Expires"].map(
                (v) => (
                  <th key={v} className="px-4 py-3">
                    {v}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c._id.toString()} className="border-t">
                <td className="px-4 py-3 font-semibold">{c.code}</td>
                <td className="px-4 py-3">{c.type}</td>
                <td className="px-4 py-3">{c.value}</td>
                <td className="px-4 py-3">
                  {c.usedCount}/{c.usageLimit || "∞"}
                </td>
                <td className="px-4 py-3">
                  {c.isActive ? "Active" : "Inactive"}
                </td>
                <td className="px-4 py-3">
                  {c.expiresAt
                    ? new Date(c.expiresAt).toLocaleDateString("en-BD")
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
