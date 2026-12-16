import Image from "next/image";
import Link from "next/link";
import ProductCardAddToCart from "@/components/storefront/ProductCardAddToCart";

const money = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});

export default function ProductCard({ product }) {
  const image =
    product.images?.find((item) => item.isPrimary)?.url ||
    product.images?.[0]?.url;
  const hasDiscount = Number(product.compareAtPrice) > Number(product.price);

  return (
    <article className="group min-w-0">
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-[4/4.6] overflow-hidden rounded-lg bg-[#f0eee8]"
      >
        {image ? (
          <Image
            src={image}
            alt={product.images?.[0]?.alt || product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="grid h-full place-items-center text-sm text-neutral-400">
            No image available
          </div>
        )}
        {hasDiscount ? (
          <span className="absolute left-3 top-3 rounded-md bg-[var(--store-primary)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
            Sale
          </span>
        ) : null}
      </Link>

      <div className="pt-3">
        {product.category?.name ? (
          <p className="mb-1 text-xs text-neutral-500">{product.category.name}</p>
        ) : null}
        <Link
          href={`/product/${product.slug}`}
          className="line-clamp-2 text-sm font-medium leading-5 text-neutral-900 transition-colors hover:text-[var(--store-primary)]"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-[var(--store-primary)]">
            {money.format(product.price)}
          </span>
          {hasDiscount ? (
            <span className="text-xs text-neutral-400 line-through">
              {money.format(product.compareAtPrice)}
            </span>
          ) : null}
        </div>

        <ProductCardAddToCart
          productId={product._id.toString()}
          productName={product.name}
          stockQuantity={product.stock?.quantity ?? 0}
        />
      </div>
    </article>
  );
}
