import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/get-current-user";

export const metadata = {
  title: "Track your order | HajjiCare",
  description: "View your HajjiCare orders and follow each delivery from your account.",
};

export default async function TrackOrderPage() {
  const user = await getCurrentUser();

  if (!user) redirect("/login?redirect=%2Ftrack-order");
  if (user.role !== "user") redirect("/");

  // Signed-in customers can access their own orders without entering extra details.
  redirect("/account/orders");
}
