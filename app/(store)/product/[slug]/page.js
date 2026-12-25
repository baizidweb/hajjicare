import Link from "next/link";
import { CheckCircle2, Package, ShieldCheck, Truck } from "lucide-react";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/shared/Breadcrumb";
import ProductGallery from "@/components/store/pdp/ProductGallery";
import ProductTabs from "@/components/store/pdp/ProductTabs";
import ProductPurchaseActions from "@/components/store/pdp/ProductPurchaseActions";
import RelatedProducts from "@/components/store/pdp/RelatedProducts";
import WishlistButton from "@/components/store/account/WishlistButton";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { isProductWishlisted } from "@/services/customer/account";
import {
  getProductBySlug,
  getRelatedProducts,
  getProductReviewSummary,
  getApprovedProductReviews,
} from "@/services/product/queries";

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
    product.seoDescription ||
    product.description?.slice(0, 155) ||
    "Shop " + product.name + " at HajjiCare.";
  const title = product.seoTitle || product.name + " | HajjiCare";

  return {
    title,
    description,
    alternates: { canonical: "/product/" + product.slug },
    openGraph: {
      title,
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
  const [relatedProducts, reviewSummary, reviews, currentUser] = await Promise.all([
    getRelatedProducts(product._id, category?._id),
    getProductReviewSummary(product._id),
    getApprovedProductReviews(product._id),
    getCurrentUser(),
  ]);
  const isWishlisted = currentUser?.role === "user"
    ? await isProductWishlisted(currentUser._id, product._id)
    : false;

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
              ? [
                  {
                    label: category.name,
                    href: "/collections/" + category.slug,
                  },
                ]
              : []),
            { label: product.name },
          ]}
        />

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,0.92fr)] lg:gap-10 xl:gap-14">
          <ProductGallery
            images={product.images || []}
            productName={product.name}
          />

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
                  <span className="rounded-sm bg-store-accent/15 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-brand-bronze">Featured</span>
                ) : null}
                {product.isBestSeller ? (
                  <span className="rounded-sm bg-amber-50 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-amber-700">Best seller</span>
                ) : null}
                {product.isNewArrival ? (
                  <span className="rounded-sm bg-sky-50 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-sky-700">New arrival</span>
                ) : null}
              </div>

              <div className="mt-3 flex items-start justify-between gap-3">
                <h1 className="min-w-0 text-2xl font-semibold leading-tight tracking-tight text-store-foreground sm:text-3xl xl:text-[34px]">
                  {product.name}
                </h1>
                {currentUser?.role === "user" ? (
                  <WishlistButton productId={String(product._id)} isWishlisted={isWishlisted} />
                ) : null}
              </div>

              {product.sku ? (
                <p className="mt-2 text-[11px] text-store-muted">
                  SKU:{" "}
                  <span className="font-medium text-store-text-secondary">
                    {product.sku}
                  </span>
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
                  You save {formatPrice(compareAtPrice - price)} on this
                  product.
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
                    <span className="text-xs font-semibold text-store-success">
                      In stock
                    </span>
                    {Number(product.stock) <= Number(product.lowStockThreshold ?? 5) ? (
                      <span className="text-[11px] text-store-muted">
                        · Only {product.stock} left
                      </span>
                    ) : null}
                  </>
                )}
              </div>

              <ProductPurchaseActions
                product={{ ...cartProduct, sku: product.sku }}
                outOfStock={outOfStock}
              />

              <div className="mt-3 flex items-center gap-2 text-xs text-store-text-secondary">
                <Truck size={15} className="shrink-0 text-store-primary" />
                <Link
                  href="/track-order"
                  className="font-medium transition-colors hover:text-store-primary"
                >
                  Track your order
                </Link>
                <span className="text-store-border">·</span>
                <span className="text-store-muted">
                  Need help? Contact us on WhatsApp.
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-5 gap-y-4 border-t border-store-border pt-5">
              <ProductFact
                icon={Package}
                label="Product"
                value="HajjiCare selection"
              />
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
                <ProductFact
                  icon={ShieldCheck}
                  label="Brand"
                  value={brand.name}
                />
              ) : null}
            </div>
          </div>
        </section>

        <ProductTabs
          description={product.description}
          specifications={product.specifications || []}
          productId={String(product._id)}
          productSlug={product.slug}
          reviewSummary={reviewSummary}
          reviews={reviews}
        />

        <RelatedProducts
          products={relatedProducts}
          categorySlug={category?.slug}
        />
      </div>
    </main>
  );
}
