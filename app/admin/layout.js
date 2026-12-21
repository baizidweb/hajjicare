import AdminShell from "@/components/admin/AdminShell";

export const metadata = {
  title: {
    default: "Admin Dashboard | HajjiCare",
    template: "%s | HajjiCare Admin",
  },
};

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
