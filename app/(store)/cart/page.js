export const metadata = { title: "Shopping cart | HajjiCare" };

export default function CartPage() {
  return (
    <main className="store-container min-h-[50vh] py-12">
      <h1 className="text-2xl font-semibold tracking-tight text-store-foreground">Shopping cart</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-store-muted">Review items before checkout.</p>
    </main>
  );
}
