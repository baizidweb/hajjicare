import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/get-current-user";

export const metadata = { title: "Wishlist | HajjiCare" };

export default async function WishlistPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "user") {
    redirect("/login?redirect=%2Faccount%2Fwishlist");
  }
  redirect("/account/wishlist");
}
