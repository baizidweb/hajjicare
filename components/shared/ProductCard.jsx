import Image from "next/image";
import Link from "next/link";
import { PackageSearch } from "lucide-react";
import AddToCartButton from "@/components/store/cart/AddToCartButton";
import WishlistButton from "@/components/store/account/WishlistButton";

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export default function ProductCard({
  product,
  view = "grid",
  showWishlistAction = false,
}) {
  const image = product.images?.[0];
  const imageUrl =
    typeof image?.url === "string" && image.url.trim() ? image.url : null;
  const price = Number(product.price) || 0;
  const compareAtPrice = Number(product.compareAtPrice) || 0;
  const hasDiscount = compareAtPrice > price;
  const discount = hasDiscount
    ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
    : 0;

  const stock = Number(product.stock);
  const hasStockValue = Number.isFinite(stock);
  const outOfStock = hasStockValue && stock <= 0;
  const availableStock = hasStockValue ? stock : 99;

  // Client component-e sudhu serializable product data pathai.
  const cartProduct = {
    _id: String(product._id),
    name: product.name,
    slug: product.slug,
    price,
    stock: availableStock,
    images: imageUrl ? [{ url: imageUrl }] : [],
  };

  const imageContent = imageUrl ? (
    <Image
      src={imageUrl}
      alt={image.alt || product.name}
      fill
      unoptimized
      sizes={
        view === "list"
          ? "(max-width: 639px) 112px, 144px"
          : "(max-width: 639px) 46vw, (max-width: 1023px) 30vw, (max-width: 1535px) 18vw, 15vw"
      }
      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
    />
  ) : (
    <div className="flex h-full flex-col items-center justify-center gap-2 text-muted">
      <PackageSearch size={32} strokeWidth={1.4} />
      <span className="text-small">Image coming soon</span>
    </div>
  );

  if (view === "list") {
    return (
      <article className="group flex min-w-0 gap-3 rounded-md border border-border bg-surface p-3 transition-colors duration-200 hover:border-primary/40 sm:items-center sm:gap-5 sm:p-2.5">
        <div className="relative w-28 shrink-0 sm:w-36">
          <Link
            href={"/product/" + product.slug}
            aria-label={"View " + product.name}
            className="relative block aspect-square cursor-pointer overflow-hidden rounded-sm bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            {imageContent}
            {hasDiscount ? (
              <span className="absolute left-2 top-2 rounded-sm bg-primary px-2 py-1 text-xs font-semibold text-white">
                Save {discount}%
              </span>
            ) : null}
            {outOfStock ? (
              <span className="absolute inset-x-1 bottom-1 rounded-sm bg-surface px-2 py-1 text-center text-small font-semibold text-danger sm:inset-x-2 sm:bottom-2">
                Out of stock
              </span>
            ) : null}
          </Link>

          {showWishlistAction ? (
            <div className="absolute right-2 top-2 z-10">
              <WishlistButton productId={product._id} isWishlisted />
            </div>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-start self-stretch py-1 sm:justify-center">
          <Link
            href={"/product/" + product.slug}
            className="line-clamp-2 cursor-pointer text-body font-semibold leading-6 text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline"
          >
            {product.name}
          </Link>

          {product.description ? (
            <p className="mt-2 hidden max-w-2xl line-clamp-2 text-small leading-5 text-muted sm:block">
              {product.description}
            </p>
          ) : null}

          <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-base font-bold text-primary">
              {formatPrice(price)}
            </span>
            {hasDiscount ? (
              <span className="text-small text-muted line-through">
                {formatPrice(compareAtPrice)}
              </span>
            ) : null}
          </div>

          <div className="mt-auto pt-3">
            <AddToCartButton product={cartProduct} view="list" />
          </div>
        </div>
        
      </article>
    );
  }

  return (
    <article className="group flex min-w-0 flex-col rounded-md border border-border bg-surface p-2.5 transition-colors duration-200 hover:border-primary/40 sm:p-3">
      <div className="relative">
        <Link
          href={"/product/" + product.slug}
          aria-label={"View " + product.name}
          className="relative block aspect-square cursor-pointer overflow-hidden rounded-sm bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          {imageContent}
          {hasDiscount ? (
            <span className="absolute left-2 top-2 rounded-sm bg-accent px-2 py-1 text-small font-semibold text-foreground">
              Save {discount}%
            </span>
          ) : null}
          {outOfStock ? (
            <span className="absolute bottom-2 left-2 rounded-sm bg-surface px-2 py-1 text-small font-semibold text-danger">
              Out of stock
            </span>
          ) : null}
        </Link>

        {showWishlistAction ? (
          <div className="absolute right-2 top-2 z-10">
            <WishlistButton productId={product._id} isWishlisted />
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <Link
          href={"/product/" + product.slug}
          className="line-clamp-2 cursor-pointer text-body font-medium leading-6 text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-sm font-bold text-primary">
            {formatPrice(price)}
          </span>
          {hasDiscount ? (
            <span className="text-small text-muted line-through">
              {formatPrice(compareAtPrice)}
            </span>
          ) : null}
        </div>

        <div className="mt-auto">
          <AddToCartButton product={cartProduct} />
        </div>
      </div>
    </article>
  );
}
