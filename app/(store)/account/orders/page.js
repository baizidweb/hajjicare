export const metadata = { title: "My orders | HajjiCare" };

export default function OrdersPage() {
  return (
    <main className="store-container min-h-[50vh] py-12">
      <h1 className="text-2xl font-semibold tracking-tight text-store-foreground">My orders</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-store-muted">Review your order history.</p>
    </main>
  );
}
