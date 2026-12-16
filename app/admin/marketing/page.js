import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/auth";
import Coupon from "@/models/Coupon";
import { createCouponAction } from "@/app/actions/adminActions";

export const metadata = {
  title: "Marketing | HajjiCare Admin",
  robots: { index: false, follow: false },
};

export default async function AdminMarketingPage() {
  await requireRole(["admin", "manager"]);
  await connectDB();

  const coupons = await Coupon.find({})
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-8">
      <div>
        <h1 className="text-2xl font-semibold">Marketing</h1>
        <p className="mt-1 text-sm text-slate-500">
          Create and manage discount coupons for your store.
        </p>
      </div>

      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold">Create coupon</h2>
        <form action={createCouponAction} className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">Coupon code</span>
            <input name="code" required minLength={3} maxLength={30} pattern="[A-Za-z0-9_-]+" placeholder="EID2027" className="rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-[var(--admin-primary)] focus:ring-2 focus:ring-[var(--admin-primary)]/15" />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">Discount type</span>
            <select name="type" required defaultValue="percentage" className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-[var(--admin-primary)] focus:ring-2 focus:ring-[var(--admin-primary)]/15">
              <option value="percentage">Percentage</option>
              <option value="fixed">Fixed amount (৳)</option>
            </select>
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">Discount value</span>
            <input name="value" type="number" required min="0.01" step="0.01" placeholder="10" className="rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-[var(--admin-primary)] focus:ring-2 focus:ring-[var(--admin-primary)]/15" />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">Minimum order (৳)</span>
            <input name="minOrder" type="number" min="0" step="0.01" defaultValue="0" className="rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-[var(--admin-primary)] focus:ring-2 focus:ring-[var(--admin-primary)]/15" />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">Maximum discount (৳)</span>
            <input name="maxDiscount" type="number" min="0.01" step="0.01" placeholder="Optional" className="rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-[var(--admin-primary)] focus:ring-2 focus:ring-[var(--admin-primary)]/15" />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">Usage limit</span>
            <input name="usageLimit" type="number" min="1" step="1" placeholder="Unlimited" className="rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-[var(--admin-primary)] focus:ring-2 focus:ring-[var(--admin-primary)]/15" />
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2 xl:col-span-3">
            <input type="checkbox" name="isActive" defaultChecked className="size-4 accent-[var(--admin-primary)]" />
            Active immediately
          </label>
          <div className="sm:col-span-2 xl:col-span-3">
            <button className="rounded-lg bg-[var(--admin-primary)] px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90">
              Create coupon
            </button>
          </div>
        </form>
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold">Coupons</h2>
          <span className="text-sm text-slate-500">{coupons.length} latest records</span>
        </div>
        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                {["Code", "Discount", "Minimum order", "Usage", "Status", "Expires"].map((label) => (
                  <th key={label} className="px-4 py-3 font-medium">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon._id.toString()} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-semibold">{coupon.code}</td>
                  <td className="px-4 py-3">{coupon.type === "percentage" ? `${coupon.value}%` : `৳${coupon.value}`}</td>
                  <td className="px-4 py-3">৳{coupon.minOrder}</td>
                  <td className="px-4 py-3">{coupon.usedCount}{coupon.usageLimit ? ` / ${coupon.usageLimit}` : " / Unlimited"}</td>
                  <td className="px-4 py-3">
                    <span className={coupon.isActive ? "font-medium text-emerald-700" : "font-medium text-slate-500"}>
                      {coupon.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">{coupon.expiresAt ? new Date(coupon.expiresAt).toLocaleDateString("en-BD") : "No expiry"}</td>
                </tr>
              ))}
              {coupons.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-500">No coupons created yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
