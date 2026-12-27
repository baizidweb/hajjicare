import Link from "next/link";
import {
  BadgeCheck,
  CheckCircle2,
  Package,
  ShieldCheck,
  Truck,
} from "lucide-react";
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
    <div className="flex min-w-0 items-start gap-3 py-1">
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-primary">
        <Icon size={18} strokeWidth={1.8} />
      </span>
      <div className="min-w-0">
        <p className="text-small text-muted">{label}</p>
        <div className="mt-0.5 break-words text-small font-semibold text-foreground">
          {value}
        </div>
      </div>
    </div>
  );
}

function ProductBadge({ children, tone = "neutral" }) {
  const styles = {
    neutral: "border border-border bg-surface text-secondary",
    primary: "border border-primary/15 bg-primary-subtle text-primary",
    accent: "border border-accent/30 bg-accent/10 text-bronze",
  };

  return (
    <span
      className={
        "inline-flex items-center rounded-sm px-2.5 py-1 text-small font-semibold " +
        styles[tone]
      }
    >
      {children}
    </span>
  );
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const price = Number(product.price) || 0;
  const compareAtPrice = Number(product.compareAtPrice) || 0;
  const discount = getDiscount(price, compareAtPrice);
  const stock = Number(product.stock) || 0;
  const outOfStock = stock <= 0;
  const category = product.category;
  const brand = product.brand;

  const [relatedProducts, reviewSummary, reviews, currentUser] =
    await Promise.all([
      getRelatedProducts(product._id, category?._id),
      getProductReviewSummary(product._id),
      getApprovedProductReviews(product._id),
      getCurrentUser(),
    ]);

  const isWishlisted =
    currentUser?.role === "user"
      ? await isProductWishlisted(currentUser._id, product._id)
      : false;

  const cartProduct = {
    _id: String(product._id),
    name: product.name,
    slug: product.slug,
    price,
    stock,
    images: product.images || [],
  };

  return (
    <main className="min-h-screen bg-surface">
      <div className="store-container py-5 sm:py-7 lg:py-9">
        <Breadcrumb
          className="mb-6 sm:mb-8"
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

        <section className="grid items-start gap-7 lg:grid-cols-2 lg:gap-9 xl:gap-12">
          <div className="min-w-0">
            <ProductGallery
              images={product.images || []}
              productName={product.name}
            />
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4">
              <ProductFact
                icon={ShieldCheck}
                label="Carefully selected"
                value="Quality-focused products"
              />
              <ProductFact
                icon={Truck}
                label="Delivery"
                value="Available across Bangladesh"
              />
            </div>
          </div>

          <div className="min-w-0 lg:sticky lg:top-24">
            <div className="rounded-md border border-border bg-surface p-4 sm:p-6 xl:p-7">
              <div className="flex flex-wrap items-center gap-2">
                {brand?.name ? (
                  <Link
                    href={"/brands/" + brand.slug}
                    className="text-small font-semibold text-primary transition-colors hover:text-primary-hover"
                  >
                    {brand.name}
                  </Link>
                ) : (
                  <span className="text-small font-semibold text-primary">
                    HajjiCare essentials
                  </span>
                )}
                {product.isFeatured ? (
                  <ProductBadge tone="accent">Featured</ProductBadge>
                ) : null}
                {product.isBestSeller ? (
                  <ProductBadge tone="primary">Best seller</ProductBadge>
                ) : null}
                {product.isNewArrival ? (
                  <ProductBadge>New arrival</ProductBadge>
                ) : null}
              </div>

              <div className="mt-4 flex items-start justify-between gap-3">
                <h1 className="min-w-0 text-section-title font-semibold leading-tight tracking-tight text-foreground sm:text-page-title">
                  {product.name}
                </h1>
                {currentUser?.role === "user" ? (
                  <WishlistButton
                    productId={String(product._id)}
                    isWishlisted={isWishlisted}
                  />
                ) : null}
              </div>

              {product.sku ? (
                <p className="mt-3 text-small text-muted">
                  SKU{" "}
                  <span className="font-medium text-secondary">
                    {product.sku}
                  </span>
                </p>
              ) : null}

              <div className="mt-6 flex flex-wrap items-end gap-x-3 gap-y-2 rounded-md bg-primary-subtle p-4 sm:p-5">
                <div className="min-w-0">
                  <p className="text-small font-medium text-secondary">Price</p>
                  <p className="mt-1 text-page-title font-bold leading-tight tracking-tight text-primary tabular-nums">
                    {formatPrice(price)}
                  </p>
                </div>
                {discount > 0 ? (
                  <div className="flex flex-wrap items-center gap-2 pb-1">
                    <span className="text-small text-muted line-through">
                      {formatPrice(compareAtPrice)}
                    </span>
                    <ProductBadge tone="accent">Save {discount}%</ProductBadge>
                  </div>
                ) : null}
                {discount > 0 ? (
                  <p className="w-full text-small font-medium text-primary">
                    You save {formatPrice(compareAtPrice - price)} on this
                    product.
                  </p>
                ) : null}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span
                  className={
                    "inline-flex items-center gap-2 rounded-sm px-2.5 py-1.5 text-small font-semibold " +
                    (outOfStock
                      ? "bg-danger/10 text-danger"
                      : "bg-success/10 text-success")
                  }
                >
                  <span
                    className={
                      "size-2 rounded-full " +
                      (outOfStock ? "bg-danger" : "bg-success")
                    }
                  />
                  {outOfStock ? "Currently unavailable" : "In stock"}
                </span>
                {!outOfStock &&
                stock <= Number(product.lowStockThreshold ?? 5) ? (
                  <span className="text-small text-muted">
                    Only {stock} left
                  </span>
                ) : null}
              </div>

              <ProductPurchaseActions
                product={{ ...cartProduct, sku: product.sku }}
                outOfStock={outOfStock}
              />

              <div className="mt-5 grid gap-3 border-t border-border pt-5 sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <BadgeCheck
                    size={18}
                    className="mt-0.5 shrink-0 text-primary"
                  />
                  <p className="text-small leading-5 text-secondary">
                    Carefully selected products for your everyday needs.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <Truck size={18} className="mt-0.5 shrink-0 text-primary" />
                  <p className="text-small leading-5 text-secondary">
                    Delivery details and charges are confirmed at checkout.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-4 rounded-md border border-border bg-surface p-4 sm:p-5">
              {category?.name ? (
                <ProductFact
                  icon={Package}
                  label="Category"
                  value={
                    <Link
                      href={"/collections/" + category.slug}
                      className="transition-colors hover:text-primary"
                    >
                      {category.name}
                    </Link>
                  }
                />
              ) : null}
              {brand?.name ? (
                <ProductFact
                  icon={CheckCircle2}
                  label="Brand"
                  value={brand.name}
                />
              ) : null}
              <ProductFact
                icon={Package}
                label="Product availability"
                value={outOfStock ? "Out of stock" : "Ready to order"}
              />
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
