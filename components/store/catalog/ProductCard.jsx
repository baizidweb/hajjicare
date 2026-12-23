import Image from "next/image";
import Link from "next/link";
import { PackageSearch } from "lucide-react";
import AddToCartButton from "@/components/store/cart/AddToCartButton";

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export default function ProductCard({ product, view = "grid" }) {
  const image = product.images?.[0];
  const price = Number(product.price) || 0;
  const compareAtPrice = Number(product.compareAtPrice) || 0;
  const hasDiscount = compareAtPrice > price && price >= 0;
  const discount = hasDiscount
    ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
    : 0;
  const outOfStock =
    Number.isFinite(Number(product.stock)) && Number(product.stock) <= 0;

  const imageContent = image?.url ? (
    <Image
      src={image.url}
      alt={image.alt || product.name}
      fill
      unoptimized
      sizes={
        view === "list"
          ? "(max-width: 639px) 112px, 144px"
          : "(max-width: 639px) 46vw, (max-width: 1023px) 30vw, (max-width: 1535px) 18vw, 15vw"
      }
      className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
    />
  ) : (
    <div className="flex h-full flex-col items-center justify-center gap-2 text-store-muted">
      <PackageSearch size={28} strokeWidth={1.4} />
      <span className="text-[10px]">Image coming soon</span>
    </div>
  );

  if (view === "list") {
    return (
      <article className="group flex min-w-0 gap-3 border-b border-store-border pb-4 sm:gap-5">
        <Link
          href={"/product/" + product.slug}
          aria-label={"View " + product.name}
          className="relative aspect-square w-28 shrink-0 overflow-hidden rounded-md border border-store-border bg-store-surface-muted cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary focus-visible:ring-offset-2 sm:w-36"
        >
          {imageContent}
          {hasDiscount ? (
            <span className="absolute left-2 top-2 rounded-sm bg-store-primary px-2 py-1 text-[10px] font-bold text-white">
              -{discount}%
            </span>
          ) : null}
        </Link>

        <div className="flex min-w-0 flex-1 flex-col items-start py-0.5">
          <Link
            href={"/product/" + product.slug}
            className="line-clamp-2 cursor-pointer text-sm font-semibold leading-5 text-store-foreground transition-colors hover:text-store-primary focus-visible:outline-none focus-visible:underline"
          >
            {product.name}
          </Link>
          {outOfStock ? (
            <span className="mt-2 text-xs font-medium text-store-danger">
              Out of stock
            </span>
          ) : null}
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-sm font-bold text-store-primary">
              {formatPrice(price)}
            </span>
            {hasDiscount ? (
              <span className="text-xs text-store-muted line-through">
                {formatPrice(compareAtPrice)}
              </span>
            ) : null}
          </div>
          <div className="mt-auto w-full pt-3 sm:w-auto">
            <AddToCartButton product={product} view="list" />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex min-w-0 flex-col rounded-md border border-store-border bg-white p-2 transition-colors duration-200 hover:border-store-primary/40 sm:p-3">
      <Link
        href={"/product/" + product.slug}
        aria-label={"View " + product.name}
        className="relative block aspect-square overflow-hidden rounded-sm bg-store-surface-muted cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary focus-visible:ring-offset-2"
      >
        {imageContent}
        {hasDiscount ? (
          <span className="absolute left-2 top-2 rounded-sm bg-store-primary px-2 py-1 text-[10px] font-bold text-white">
            -{discount}%
          </span>
        ) : null}
        {outOfStock ? (
          <span className="absolute bottom-2 left-2 rounded-sm bg-white/95 px-2 py-1 text-[10px] font-semibold text-store-danger">
            Out of stock
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col pt-3">
        <Link
          href={"/product/" + product.slug}
          className="line-clamp-2 min-h-10 cursor-pointer text-sm font-medium leading-5 text-store-foreground transition-colors hover:text-store-primary focus-visible:outline-none focus-visible:underline"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex min-h-5 flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-sm font-bold text-store-primary">
            {formatPrice(price)}
          </span>
          {hasDiscount ? (
            <span className="text-xs text-store-muted line-through">
              {formatPrice(compareAtPrice)}
            </span>
          ) : null}
        </div>

        <div className="mt-auto pt-3">
          <AddToCartButton product={product} />
        </div>
      </div>
    </article>
  );
}
