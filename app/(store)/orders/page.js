import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/get-current-user";

export const metadata = { title: "Orders | HajjiCare" };

export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "user") {
    redirect("/login?redirect=%2Faccount%2Forders");
  }
  redirect("/account/orders");
}
