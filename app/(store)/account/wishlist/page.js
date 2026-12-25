import Link from "next/link";
import { Heart } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getCustomerWishlist } from "@/services/customer/account";
import ProductGrid from "@/components/shared/ProductGrid";
import Pagination from "@/components/shared/Pagination";
import Toolbar from "@/components/shared/Toolbar";

export const metadata = { title: "My wishlist | HajjiCare" };

export default async function CustomerWishlistPage({ searchParams }) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const { products, pagination } = await getCustomerWishlist(
    user._id,
    params?.page,
    params?.sort,
  );

  const view = params?.view === "list" ? "list" : "grid";

  return (
    <div className="space-y-4">
      {products.length ? (
        <>
          <Toolbar
            heading="My Wishlist"
            total={pagination.total}
            page={pagination.page}
            limit={pagination.limit}
            showFilters={false}
          />
          <ProductGrid
            products={products}
            view={view}
            showWishlistAction
          />
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            className="pt-4"
          />
        </>
      ) : (
        <div className="rounded-lg border border-dashed border-store-border bg-white px-5 py-12 text-center">
          <Heart size={23} className="mx-auto text-store-muted" />
          <h3 className="mt-3 text-sm font-semibold text-store-foreground">
            Your wishlist is empty
          </h3>
          <p className="mt-1 text-xs text-store-muted">
            Save products you like and find them here later.
          </p>
          <Link
            href="/shop"
            className="mt-4 inline-flex h-9 items-center rounded-md bg-store-primary px-4 text-xs font-semibold text-white hover:bg-brand-deep-green"
          >
            Browse products
          </Link>
        </div>
      )}
    </div>
  );
}
