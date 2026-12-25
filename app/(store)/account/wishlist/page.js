import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getCustomerWishlist } from "@/services/customer/account";
import { WishlistRemoveButton } from "@/components/store/account/WishlistButton";

export const metadata = { title: "My wishlist | HajjiCare" };

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(Number(value) || 0);
}

export default async function CustomerWishlistPage() {
  const user = await getCurrentUser();
  const products = await getCustomerWishlist(user._id);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-store-foreground">My wishlist</h2>
        <p className="mt-1 text-xs text-store-muted">Your saved essentials, ready whenever you are.</p>
      </div>
      {products.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <article key={product._id} className="overflow-hidden rounded-lg border border-store-border bg-white">
              <Link href={"/product/" + product.slug} className="relative block aspect-square bg-store-background">
                {product.image ? <Image src={product.image} alt={product.name} fill unoptimized sizes="(max-width: 640px) 45vw, 220px" className="object-cover transition-transform duration-300 hover:scale-[1.03]" /> : <span className="flex h-full items-center justify-center text-store-muted"><ShoppingBag size={24} /></span>}
              </Link>
              <div className="p-3">
                <Link href={"/product/" + product.slug} className="line-clamp-2 min-h-10 text-xs font-semibold leading-5 text-store-foreground hover:text-store-primary">{product.name}</Link>
                <p className="mt-2 text-sm font-bold text-store-primary">{formatPrice(product.price)}</p>
                <p className={"mt-1 text-[10px] " + (product.stock > 0 ? "text-store-success" : "text-store-danger")}>{product.stock > 0 ? "In stock" : "Currently unavailable"}</p>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-store-border pt-2">
                  <Link href={"/product/" + product.slug} className="text-[11px] font-semibold text-store-primary hover:underline">View product</Link>
                  <WishlistRemoveButton productId={product._id} />
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-store-border bg-white px-5 py-12 text-center">
          <Heart size={23} className="mx-auto text-store-muted" />
          <h3 className="mt-3 text-sm font-semibold text-store-foreground">Your wishlist is empty</h3>
          <p className="mt-1 text-xs text-store-muted">Save products you like and find them here later.</p>
          <Link href="/shop" className="mt-4 inline-flex h-9 items-center rounded-md bg-store-primary px-4 text-xs font-semibold text-white hover:bg-brand-deep-green">Browse products</Link>
        </div>
      )}
    </div>
  );
}
