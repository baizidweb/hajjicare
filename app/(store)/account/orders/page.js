import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/get-current-user";

export const metadata = { title: "My orders | HajjiCare" };

export default async function OrdersPage() {
  const user = await getCurrentUser();

  if (!user) redirect("/login?redirect=%2Faccount%2Forders");

  return (
    <main className="store-container min-h-[50vh] py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-store-foreground">My orders</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-store-muted">Your order history will appear here.</p>
    </main>
  );
}
