import { requireRole } from "@/lib/auth";

export default async function AdminSettingsLayout({ children }) {
  await requireRole(["admin", "manager"]);
  return children;
}
