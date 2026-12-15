import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getWishlist } from "@/services/wishlistService";
import ProductCard from "@/components/storefront/ProductCard";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { toggleWishlistAction } from "@/app/actions/storeActions";
export const metadata = {
  title: "Wishlist | HajjiCare",
  robots: { index: false, follow: false },
};
export default async function WishlistPage() {
  const user = await requireUser();
  const wishlist = await getWishlist(user._id);
  const products = (wishlist?.products || []).filter(Boolean);
  return (
    <StorefrontShell>
      <main className="store-container min-h-[60vh] py-10">
        <h1 className="text-3xl font-semibold">My wishlist</h1>
        {products.length ? (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <div key={p._id.toString()}>
                <ProductCard product={p} />
                <form action={toggleWishlistAction} className="mt-2">
                  <input
                    type="hidden"
                    name="productId"
                    value={p._id.toString()}
                  />
                  <button className="w-full rounded-lg border px-3 py-2 text-xs font-medium">
                    Remove from wishlist
                  </button>
                </form>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-lg border border-dashed p-12 text-center">
            <p className="text-sm text-neutral-500">Your wishlist is empty.</p>
            <Link
              href="/products"
              className="mt-4 inline-flex rounded-lg bg-[var(--store-primary)] px-4 py-3 text-sm font-semibold text-white"
            >
              Explore products
            </Link>
          </div>
        )}
      </main>
    </StorefrontShell>
  );
}
