"use client";

import Image from "next/image";
import Link from "next/link";
import { PackageSearch, ShoppingCart } from "lucide-react";

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(value || 0);
}

export default function ProductCard({ product, view = "grid" }) {
  const image = product.images?.[0];
  const hasDiscount = Number(product.compareAtPrice) > Number(product.price);
  const discount = hasDiscount ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;

  return (
    <article className={"group min-w-0 " + (view === "list" ? "flex gap-4 border-b border-store-border pb-4" : "")}>
      <Link href={"/products/" + product.slug} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary focus-visible:ring-offset-2">
        <div className={"relative overflow-hidden rounded-md border border-store-border bg-store-surface-muted " + (view === "list" ? "aspect-square w-28 shrink-0 sm:w-36" : "aspect-square")}>
          {image?.url ? (
            <Image src={image.url} alt={image.alt || product.name} fill unoptimized sizes="(max-width: 639px) 46vw, (max-width: 1023px) 30vw, (max-width: 1535px) 18vw, 15vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-store-muted"><PackageSearch size={26} strokeWidth={1.4} /><span className="text-[10px]">Image coming soon</span></div>
          )}
          {hasDiscount ? <span className="absolute left-2 top-2 rounded-md bg-store-primary px-2 py-1 text-[10px] font-bold text-white">-{discount}%</span> : null}
        </div>
        <div className={view === "list" ? "min-w-0 flex-1 pt-1" : "pt-3"}>
          <h3 className="line-clamp-2 min-h-10 text-sm font-medium leading-5 text-store-foreground transition-colors group-hover:text-store-primary">{product.name}</h3>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-sm font-bold text-store-primary">{formatPrice(product.price)}</span>
            {hasDiscount ? <span className="text-xs text-store-muted line-through">{formatPrice(product.compareAtPrice)}</span> : null}
          </div>
        </div>
      </Link>
      <button type="button" disabled className={"mt-3 inline-flex h-9 items-center justify-center gap-2 rounded-md border border-store-border bg-store-surface-muted px-3 text-xs font-semibold text-store-muted cursor-not-allowed " + (view === "list" ? "w-fit" : "w-full")} title="Cart integration is not available yet">
        <ShoppingCart size={14} /> Add to cart
      </button>
    </article>
  );
}
