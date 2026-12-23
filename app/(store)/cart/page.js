import CartContent from "@/components/store/cart/CartContent";

export const metadata = { title: "Shopping cart | HajjiCare" };

export default function CartPage() {
  return (
    <main className="min-h-screen bg-store-background">
      <div className="store-container py-6 sm:py-9">
        <h1 className="mb-5 text-2xl font-semibold tracking-tight text-store-foreground">Shopping cart</h1>
        <CartContent />
      </div>
    </main>
  );
}
