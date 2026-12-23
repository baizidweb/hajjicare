import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Package,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/shared/Breadcrumb";
import ProductGallery from "@/components/store/product/ProductGallery";
import AddToCartButton from "@/components/store/cart/AddToCartButton";
import ProductGrid from "@/components/store/catalog/ProductGrid";
import {
  getProductBySlug,
  getRelatedProducts,
} from "@/services/catalog/product-service";

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function getDiscount(price, compareAtPrice) {
  if (!compareAtPrice || compareAtPrice <= price) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) return { title: "Product not found | HajjiCare" };

  const description =
    product.description?.slice(0, 155) ||
    "Shop " + product.name + " at HajjiCare.";

  return {
    title: product.name + " | HajjiCare",
    description,
    alternates: { canonical: "/product/" + product.slug },
    openGraph: {
      title: product.name + " | HajjiCare",
      description,
      images: product.images?.[0]?.url ? [product.images[0].url] : [],
      type: "website",
    },
  };
}

function ProductFact({ icon: Icon, label, value }) {
  if (!value) return null;

  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-sm bg-store-primary/[0.07] text-store-primary">
        <Icon size={16} strokeWidth={1.8} />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] text-store-muted">{label}</p>
        <div className="mt-0.5 break-words text-xs font-semibold text-store-foreground">
          {value}
        </div>
      </div>
    </div>
  );
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const price = Number(product.price) || 0;
  const compareAtPrice = Number(product.compareAtPrice) || 0;
  const discount = getDiscount(price, compareAtPrice);
  const outOfStock = Number(product.stock) <= 0;
  const category = product.category;
  const brand = product.brand;
  const relatedProducts = await getRelatedProducts(product._id, category?._id);

  const cartProduct = {
    _id: String(product._id),
    name: product.name,
    slug: product.slug,
    price,
    stock: Number(product.stock) || 0,
    images: product.images || [],
  };

  return (
    <main className="min-h-screen bg-store-background">
      <div className="store-container py-5 sm:py-7">
        <Breadcrumb
          className="mb-5"
          items={[
            { label: "Shop", href: "/shop" },
            ...(category?.name
              ? [{ label: category.name, href: "/collections/" + category.slug }]
              : []),
            { label: product.name },
          ]}
        />

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,0.92fr)] lg:gap-10 xl:gap-14">
          <ProductGallery images={product.images || []} productName={product.name} />

          <div className="min-w-0">
            <div className="border-b border-store-border pb-5">
              <div className="flex flex-wrap items-center gap-2">
                {brand?.name ? (
                  <Link
                    href={"/brands/" + brand.slug}
                    className="text-[11px] font-semibold uppercase tracking-[0.13em] text-store-primary transition-colors hover:text-brand-deep-green"
                  >
                    {brand.name}
                  </Link>
                ) : (
                  <span className="text-[11px] font-semibold uppercase tracking-[0.13em] text-store-primary">
                    HajjiCare essentials
                  </span>
                )}
                {product.isFeatured ? (
                  <span className="rounded-sm bg-store-accent/15 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-brand-bronze">
                    Featured
                  </span>
                ) : null}
              </div>

              <h1 className="mt-3 text-2xl font-semibold leading-tight tracking-tight text-store-foreground sm:text-3xl xl:text-[34px]">
                {product.name}
              </h1>

              {product.sku ? (
                <p className="mt-2 text-[11px] text-store-muted">
                  SKU: <span className="font-medium text-store-text-secondary">{product.sku}</span>
                </p>
              ) : null}

              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="text-2xl font-bold tracking-tight text-store-primary sm:text-[28px]">
                  {formatPrice(price)}
                </span>
                {discount > 0 ? (
                  <>
                    <span className="text-sm text-store-muted line-through">
                      {formatPrice(compareAtPrice)}
                    </span>
                    <span className="rounded-sm bg-store-success/10 px-2 py-1 text-[11px] font-bold text-store-success">
                      Save {discount}%
                    </span>
                  </>
                ) : null}
              </div>
              {discount > 0 ? (
                <p className="mt-1.5 text-xs text-store-success">
                  You save {formatPrice(compareAtPrice - price)} on this product.
                </p>
              ) : null}
            </div>

            <div className="py-5">
              <div className="flex items-center gap-2">
                {outOfStock ? (
                  <>
                    <span className="size-2 rounded-full bg-store-danger" />
                    <span className="text-xs font-semibold text-store-danger">
                      Currently unavailable
                    </span>
                  </>
                ) : (
                  <>
                    <span className="size-2 rounded-full bg-store-success" />
                    <span className="text-xs font-semibold text-store-success">In stock</span>
                    {Number(product.stock) <= 5 ? (
                      <span className="text-[11px] text-store-muted">
                        · Only {product.stock} left
                      </span>
                    ) : null}
                  </>
                )}
              </div>

              <div className="mt-4 max-w-sm">
                <AddToCartButton product={cartProduct} />
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 border-t border-store-border pt-4 sm:grid-cols-2">
                <div className="flex items-center gap-2.5 text-xs text-store-text-secondary">
                  <ShieldCheck size={17} className="shrink-0 text-store-primary" />
                  <span>Secure order experience</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-store-text-secondary">
                  <Truck size={17} className="shrink-0 text-store-primary" />
                  <Link href="/track-order" className="transition-colors hover:text-store-primary">
                    Track your order
                  </Link>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-5 gap-y-4 border-t border-store-border pt-5">
              <ProductFact icon={Package} label="Product" value="HajjiCare selection" />
              <ProductFact
                icon={CheckCircle2}
                label="Availability"
                value={outOfStock ? "Out of stock" : "Available to order"}
              />
              {category?.name ? (
                <ProductFact
                  icon={Package}
                  label="Category"
                  value={
                    <Link
                      href={"/collections/" + category.slug}
                      className="transition-colors hover:text-store-primary"
                    >
                      {category.name}
                    </Link>
                  }
                />
              ) : null}
              {brand?.name ? (
                <ProductFact icon={ShieldCheck} label="Brand" value={brand.name} />
              ) : null}
            </div>
          </div>
        </section>

        <section className="mt-10 border-t border-store-border pt-7 sm:mt-14 sm:pt-9">
          <div className="max-w-4xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-store-primary">
              Product information
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-store-foreground">
              Description
            </h2>
            <div className="mt-4 whitespace-pre-line text-sm leading-7 text-store-text-secondary">
              {product.description || "More product information will be available soon."}
            </div>
          </div>
        </section>

        {relatedProducts.length ? (
          <section className="mt-12 border-t border-store-border pt-8 sm:mt-16 sm:pt-10">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-store-primary">
                  Keep exploring
                </p>
                <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-store-foreground sm:text-2xl">
                  Related products
                </h2>
              </div>
              {category?.slug ? (
                <Link
                  href={"/collections/" + category.slug}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-store-primary transition-colors hover:text-brand-deep-green"
                >
                  View collection <ArrowUpRight size={14} />
                </Link>
              ) : null}
            </div>
            <ProductGrid products={relatedProducts} />
          </section>
        ) : null}
      </div>
    </main>
  );
}
