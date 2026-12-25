import ProductCard from "@/components/shared/ProductCard";

export default function ProductGrid({
  products = [],
  view = "grid",
  showWishlistAction = false,
}) {
  if (!products.length) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-md border border-dashed border-store-border bg-white px-5 py-12 text-center">
        <p className="text-sm font-semibold text-store-foreground">
          No products found
        </p>
        <p className="mt-1 text-xs text-store-muted">
          Try changing or clearing your filters.
        </p>
      </div>
    );
  }

  return (
    <div
      className={
        view === "list"
          ? "grid grid-cols-1 gap-5"
          : "grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4"
      }
    >
      {products.map((product) => (
        <ProductCard
          key={String(product._id)}
          product={product}
          view={view}
          showWishlistAction={showWishlistAction}
        />
      ))}
    </div>
  );
}
