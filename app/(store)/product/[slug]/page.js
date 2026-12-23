import Image from "next/image";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/shared/Breadcrumb";
import AddToCartButton from "@/components/store/cart/AddToCartButton";
import { getProductBySlug } from "@/services/catalog/product-service";

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(value || 0);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found | HajjiCare" };
  return { title: product.name + " | HajjiCare", description: product.description?.slice(0, 155) || "Shop " + product.name + " at HajjiCare.", alternates: { canonical: "/product/" + product.slug } };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const hasDiscount = product.compareAtPrice > product.price;
  return (
    <main className="min-h-screen bg-store-background">
      <div className="store-container py-5 sm:py-8">
        <Breadcrumb className="mb-6" items={[{ label: "Shop", href: "/shop" }, { label: product.name }]} />
        <div className="grid gap-7 rounded-md border border-store-border bg-white p-4 sm:grid-cols-2 sm:gap-10 sm:p-7">
          <div className="relative aspect-square overflow-hidden rounded-md bg-store-surface-muted">
            {product.images?.[0]?.url ? <Image src={product.images[0].url} alt={product.images[0].alt || product.name} fill priority unoptimized sizes="(max-width: 639px) 90vw, 45vw" className="object-contain" /> : <div className="flex h-full items-center justify-center text-sm text-store-muted">Image coming soon</div>}
          </div>
          <div className="flex flex-col py-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-store-primary">HajjiCare essentials</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-store-foreground sm:text-3xl">{product.name}</h1>
            <div className="mt-4 flex flex-wrap items-baseline gap-2"><span className="text-xl font-bold text-store-primary">{formatPrice(product.price)}</span>{hasDiscount ? <span className="text-sm text-store-muted line-through">{formatPrice(product.compareAtPrice)}</span> : null}</div>
            <p className="mt-4 text-sm leading-6 text-store-text-secondary">{product.description || "A thoughtfully selected essential from HajjiCare."}</p>
            <p className="mt-5 text-xs font-medium text-store-muted">{product.stock > 0 ? "In stock" : "Currently unavailable"}</p>
            <div className="mt-5 max-w-xs">{product.stock > 0 ? <AddToCartButton product={{ _id: String(product._id), name: product.name, slug: product.slug, price: product.price, stock: product.stock, images: product.images }} /> : null}</div>
          </div>
        </div>
      </div>
    </main>
  );
}
