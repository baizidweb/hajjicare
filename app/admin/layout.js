import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/layout/AdminShell";
import { getCurrentUser } from "@/lib/auth/get-current-user";

export const metadata = {
  title: {
    default: "Admin Dashboard | HajjiCare",
    template: "%s | HajjiCare Admin",
  },
};

export default async function AdminLayout({ children }) {
  const user = await getCurrentUser();

  if (!user) redirect("/login?redirect=%2Fadmin");
  if (user.role !== "admin") redirect("/");

  return <AdminShell>{children}</AdminShell>;
}
