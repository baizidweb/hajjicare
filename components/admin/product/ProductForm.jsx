"use client";

import { Input, Select, Textarea } from "@/components/shared/form";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronDown,
  Image as ImageIcon,
  LoaderCircle,
  Package,
  Star,
} from "lucide-react";
import { saveProductAction } from "@/actions/product-actions";
import SlugField from "@/components/shared/SlugField";

const initialState = { success: false, message: "" };

function FieldLabel({ htmlFor, children }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block text-small font-semibold text-secondary"
    >
      {children}
    </label>
  );
}

function ProductImagePreview({ image, name }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [image]);

  return (
    <div className="flex aspect-square max-h-[260px] items-center justify-center overflow-hidden rounded-md border border-dashed border-border bg-surface p-3">
      {image && !failed ? (
        <img
          src={image}
          alt={name ? name + " product preview" : "Product image preview"}
          className="size-full object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex flex-col items-center gap-2 text-muted">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            {failed ? <ImageIcon size={24} /> : <Package size={25} />}
          </span>
          <span className="text-small font-medium">
            {failed ? "Unable to load image" : "No product image"}
          </span>
        </div>
      )}
    </div>
  );
}

export default function ProductForm({
  product = null,
  categories = [],
  brands = [],
}) {
  const [state, formAction, pending] = useActionState(
    saveProductAction,
    initialState,
  );
  const [name, setName] = useState(product?.name || "");
  const [slug, setSlug] = useState(product?.slug || "");
  const [images, setImages] = useState(
    (product?.images || []).map((image) => image.url).join("\n"),
  );
  const [isFeatured, setIsFeatured] = useState(Boolean(product?.isFeatured));
  const [isBestSeller, setIsBestSeller] = useState(
    Boolean(product?.isBestSeller),
  );
  const [isNewArrival, setIsNewArrival] = useState(
    Boolean(product?.isNewArrival),
  );
  const router = useRouter();
  const firstImage =
    images
      .split(/\r?\n/)
      .map((url) => url.trim())
      .find(Boolean) || "";

  useEffect(() => {
    if (state.success) {
      router.push("/admin/products");
      router.refresh();
    }
  }, [state, router]);

  return (
    <div className=" w-full ">
      <header className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {product ? "Edit product" : "Add a new product"}
          </h1>
          <p className="mt-1 text-small leading-5 text-muted">
            {product
              ? "Update product information, pricing and inventory."
              : "Create a product listing for your HajjiCare store."}
          </p>
        </div>
        {product && (
          <span className="inline-flex w-fit items-center rounded-md bg-surface-muted px-2.5 py-1 text-small font-semibold text-muted">
            {product.sku || product.slug}
          </span>
        )}
      </header>

      <form
        action={formAction}
        className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]"
      >
        <Input type="hidden" name="productId" value={product?._id || ""} />
        <Input type="hidden" name="isFeatured" value={String(isFeatured)} />
        <Input type="hidden" name="isBestSeller" value={String(isBestSeller)} />
        <Input type="hidden" name="isNewArrival" value={String(isNewArrival)} />

        <div className="space-y-4">
          <section className="rounded-md border border-border bg-surface p-4 sm:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-foreground">
                Basic information
              </h2>
              <p className="mt-1 text-small text-muted">
                Start with the details customers need to identify this product.
              </p>
            </div>
            <div className="space-y-4">
              <div>
                <FieldLabel htmlFor="product-name">
                  Product name <span className="text-rose-500">*</span>
                </FieldLabel>
                <Input
                  id="product-name"
                  name="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  minLength={2}
                  maxLength={160}
                  placeholder="e.g. Premium Ihram Towel Set"
                  className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
                />
              </div>
              <SlugField
                id="product-slug"
                value={slug}
                onChange={setSlug}
                sourceValue={name}
                helperText="Used in the product URL. Keep it short, readable and unique."
                placeholder="premium-ihram-towel-set"
              />
              <div>
                <FieldLabel htmlFor="product-description">
                  Product description
                </FieldLabel>
                <Textarea
                  id="product-description"
                  name="description"
                  rows={6}
                  maxLength={10000}
                  defaultValue={product?.description || ""}
                  placeholder="Describe the product, its materials, benefits and what is included..."
                  className="w-full resize-y rounded-md border border-border bg-surface px-3 py-2.5 text-sm leading-6 text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
                />
                <p className="mt-1 text-small text-muted">
                  Up to 10,000 characters.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-md border border-border bg-surface p-4 sm:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-foreground">
                Pricing and inventory
              </h2>
              <p className="mt-1 text-small text-muted">
                Set your selling price and current available quantity.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="product-price">
                  Selling price (৳) <span className="text-rose-500">*</span>
                </FieldLabel>
                <Input
                  id="product-price"
                  name="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  defaultValue={product?.price ?? ""}
                  placeholder="0.00"
                  className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
                />
              </div>
              <div>
                <FieldLabel htmlFor="product-compare-price">
                  Compare-at price (৳)
                </FieldLabel>
                <Input
                  id="product-compare-price"
                  name="compareAtPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  defaultValue={product?.compareAtPrice ?? ""}
                  placeholder="Optional original price"
                  className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
                />
                <p className="mt-1 text-small text-muted">
                  Must be equal to or higher than selling price.
                </p>
              </div>
              <div>
                <FieldLabel htmlFor="product-sku">
                  SKU <span className="font-normal text-muted">(optional)</span>
                </FieldLabel>
                <Input
                  id="product-sku"
                  name="sku"
                  maxLength={64}
                  defaultValue={product?.sku || ""}
                  placeholder="e.g. HC-IHR-001"
                  className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm uppercase text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
                />
              </div>
              <div>
                <FieldLabel htmlFor="product-stock">
                  {product ? "On-hand stock" : "Initial stock"}{" "}
                  <span className="text-rose-500">*</span>
                </FieldLabel>
                <Input
                  id="product-stock"
                  name="stock"
                  type="number"
                  min="0"
                  max="10000000"
                  step="1"
                  required
                  readOnly={Boolean(product)}
                  defaultValue={product?.stock ?? 0}
                  className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none read-only:bg-surface-muted focus:border-primary focus:ring-2 focus:ring-primary-subtle"
                />
                {product && (
                  <p className="mt-1 text-small text-muted">
                    For stock changes, use Inventory so each adjustment is
                    recorded in the movement history.
                  </p>
                )}
              </div>
              <div>
                <FieldLabel htmlFor="product-low-stock">
                  Low-stock alert threshold
                </FieldLabel>
                <Input
                  id="product-low-stock"
                  name="lowStockThreshold"
                  type="number"
                  min="0"
                  max="10000000"
                  step="1"
                  defaultValue={product?.lowStockThreshold ?? 5}
                  className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
                />
                <p className="mt-1 text-small text-muted">
                  Show a warning when available stock reaches this quantity.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-md border border-border bg-surface p-4 sm:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-foreground">
                Product organization
              </h2>
              <p className="mt-1 text-small text-muted">
                Organize this product so customers can find it easily.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="product-category">
                  Category <span className="text-rose-500">*</span>
                </FieldLabel>
                <div className="relative">
                  <Select
                    id="product-category"
                    name="category"
                    required
                    defaultValue={product?.category || ""}
                    className="h-11 w-full cursor-pointer appearance-none rounded-md border border-border bg-surface px-3 pr-9 text-sm text-secondary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
                  >
                    <option value="" disabled>
                      Select a category
                    </option>
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                        {category.isActive ? "" : " (Inactive)"}
                      </option>
                    ))}
                  </Select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                </div>
                {!categories.length && (
                  <p className="mt-1 text-small text-danger">
                    Create a category before adding products.
                  </p>
                )}
              </div>
              <div>
                <FieldLabel htmlFor="product-brand">
                  Brand{" "}
                  <span className="font-normal text-muted">(optional)</span>
                </FieldLabel>
                <div className="relative">
                  <Select
                    id="product-brand"
                    name="brand"
                    defaultValue={product?.brand || ""}
                    className="h-11 w-full cursor-pointer appearance-none rounded-md border border-border bg-surface px-3 pr-9 text-sm text-secondary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
                  >
                    <option value="">No brand</option>
                    {brands.map((brand) => (
                      <option key={brand._id} value={brand._id}>
                        {brand.name}
                        {brand.isActive ? "" : " (Inactive)"}
                      </option>
                    ))}
                  </Select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-md border border-border bg-surface p-4 sm:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-foreground">
                Specifications and tags
              </h2>
              <p className="mt-1 text-small text-muted">
                Add searchable keywords and clear product details for shoppers.
              </p>
            </div>
            <div className="space-y-4">
              <div>
                <FieldLabel htmlFor="product-tags">Product tags</FieldLabel>
                <Input
                  id="product-tags"
                  name="tags"
                  defaultValue={(product?.tags || []).join(", ")}
                  maxLength={1000}
                  placeholder="ihram, cotton, hajj essentials"
                  className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
                />
                <p className="mt-1 text-small text-muted">
                  Separate tags with commas. Add up to 20 tags.
                </p>
              </div>
              <div>
                <FieldLabel htmlFor="product-specifications">
                  Specifications
                </FieldLabel>
                <Textarea
                  id="product-specifications"
                  name="specifications"
                  rows={5}
                  defaultValue={(product?.specifications || [])
                    .map((item) => item.name + ": " + item.value)
                    .join("\n")}
                  placeholder={
                    "Material: 100% cotton\nSize: 110 × 210 cm\nPackage: 2 pieces"
                  }
                  className="w-full resize-y rounded-md border border-border bg-surface px-3 py-2.5 text-sm leading-6 text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
                />
                <p className="mt-1 text-small text-muted">
                  One item per line in “Name: Value” format. Up to 30
                  specifications.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-md border border-border bg-surface p-4 sm:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-foreground">
                SEO settings
              </h2>
              <p className="mt-1 text-small text-muted">
                Write search-friendly metadata for the product page.
              </p>
            </div>
            <div className="space-y-4">
              <div>
                <FieldLabel htmlFor="product-seo-title">Meta title</FieldLabel>
                <Input
                  id="product-seo-title"
                  name="seoTitle"
                  maxLength={70}
                  defaultValue={product?.seoTitle || ""}
                  placeholder={name || "Product name for search results"}
                  className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
                />
                <p className="mt-1 text-small text-muted">
                  Recommended: up to 60–70 characters.
                </p>
              </div>
              <div>
                <FieldLabel htmlFor="product-seo-description">
                  Meta description
                </FieldLabel>
                <Textarea
                  id="product-seo-description"
                  name="seoDescription"
                  rows={3}
                  maxLength={160}
                  defaultValue={product?.seoDescription || ""}
                  placeholder="A concise summary to help customers understand this product from search results."
                  className="w-full resize-y rounded-md border border-border bg-surface px-3 py-2.5 text-sm leading-6 text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
                />
                <p className="mt-1 text-small text-muted">
                  Keep it clear and within 160 characters.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-md border border-border bg-surface p-4 sm:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-foreground">
                Publishing
              </h2>
              <p className="mt-1 text-small text-muted">
                Control product visibility and storefront promotion.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="product-status">Product status</FieldLabel>
                <Select
                  id="product-status"
                  name="status"
                  defaultValue={product?.status || "draft"}
                  className="h-11 w-full cursor-pointer rounded-md border border-border bg-surface px-3 text-sm text-secondary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
                >
                  <option value="draft">Draft · Hidden from storefront</option>
                  <option value="active">Active · Visible in storefront</option>
                  <option value="archived">Archived · Not for sale</option>
                </Select>
              </div>
              <button
                type="button"
                onClick={() => setIsFeatured((current) => !current)}
                aria-pressed={isFeatured}
                className={
                  "flex min-h-11 cursor-pointer items-center justify-between gap-3 self-end rounded-md border px-3 text-left transition-colors " +
                  (isFeatured
                    ? "border-warning/30 bg-warning/10 text-warning"
                    : "border-border bg-surface text-secondary")
                }
              >
                <span className="flex items-center gap-2">
                  <Star
                    size={16}
                    className={
                      isFeatured ? "fill-warning text-warning" : "text-muted"
                    }
                  />
                  <span>
                    <span className="block text-small font-semibold">
                      Featured product
                    </span>
                    <span className="mt-0.5 block text-small text-muted">
                      Highlight in selected storefront sections
                    </span>
                  </span>
                </span>
                <span
                  className={
                    "relative h-5 w-9 shrink-0 rounded-full transition-colors " +
                    (isFeatured ? "bg-warning/100" : "bg-muted/40")
                  }
                >
                  <span
                    className={
                      "absolute top-0.5 size-4 rounded-full bg-surface transition-transform " +
                      (isFeatured ? "translate-x-4" : "translate-x-0.5")
                    }
                  />
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsBestSeller((current) => !current)}
                aria-pressed={isBestSeller}
                className={
                  "flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md border px-3 text-left transition-colors " +
                  (isBestSeller
                    ? "border-warning/30 bg-warning/10 text-warning"
                    : "border-border bg-surface text-secondary")
                }
              >
                <span className="text-small font-semibold">Best seller</span>
                <span
                  className={
                    "relative h-5 w-9 shrink-0 rounded-full transition-colors " +
                    (isBestSeller ? "bg-warning/100" : "bg-muted/40")
                  }
                >
                  <span
                    className={
                      "absolute top-0.5 size-4 rounded-full bg-surface transition-transform " +
                      (isBestSeller ? "translate-x-4" : "translate-x-0.5")
                    }
                  />
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsNewArrival((current) => !current)}
                aria-pressed={isNewArrival}
                className={
                  "flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md border px-3 text-left transition-colors " +
                  (isNewArrival
                    ? "border-info/30 bg-info/10 text-info"
                    : "border-border bg-surface text-secondary")
                }
              >
                <span className="text-small font-semibold">New arrival</span>
                <span
                  className={
                    "relative h-5 w-9 shrink-0 rounded-full transition-colors " +
                    (isNewArrival ? "bg-info/100" : "bg-muted/40")
                  }
                >
                  <span
                    className={
                      "absolute top-0.5 size-4 rounded-full bg-surface transition-transform " +
                      (isNewArrival ? "translate-x-4" : "translate-x-0.5")
                    }
                  />
                </span>
              </button>
            </div>
          </section>

          {state.message && !state.success && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-md border border-danger/20 bg-danger/10 px-3 py-2.5 text-small leading-5 text-danger"
            >
              <AlertCircle size={15} className="mt-0.5 shrink-0" />{" "}
              {state.message}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Link
              href="/admin/products"
              className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md border border-border px-4 text-small font-semibold text-secondary transition-colors hover:bg-surface-muted"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={pending || !categories.length}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-5 text-small font-semibold text-inverse transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? (
                <LoaderCircle size={15} className="animate-spin" />
              ) : (
                <Check size={15} />
              )}
              {pending
                ? "Saving..."
                : product
                  ? "Save product"
                  : "Create product"}
            </button>
          </div>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-5">
          <section className="rounded-md border border-border bg-surface p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-small font-semibold text-foreground">
                  Product image
                </h2>
                <p className="mt-1 text-small text-muted">
                  First image is used as the main thumbnail.
                </p>
              </div>
              <ImageIcon size={15} className="text-muted" />
            </div>
            <ProductImagePreview image={firstImage} name={name} />
            <label
              htmlFor="product-images"
              className="mb-1.5 mt-4 block text-small font-semibold text-secondary"
            >
              Image URLs{" "}
              <span className="font-normal text-muted">(up to 8)</span>
            </label>
            <Textarea
              id="product-images"
              name="images"
              value={images}
              onChange={(event) => setImages(event.target.value)}
              rows={5}
              placeholder={
                "https://example.com/product-front.webp\nhttps://example.com/product-back.webp"
              }
              className="w-full resize-y rounded-md border border-border bg-surface px-3 py-2.5 text-small leading-5 text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
            />
            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="text-small leading-4 text-muted">
                One public image URL per line. WebP is recommended.
              </p>
              <span className="shrink-0 text-small font-semibold tabular-nums text-muted">
                {images.split("\n").filter((url) => url.trim()).length}/8
              </span>
            </div>
          </section>
          <section className="rounded-md border border-border bg-surface p-4">
            <h2 className="text-small font-semibold text-foreground">
              Product checklist
            </h2>
            <ul className="mt-2 space-y-2 text-small leading-5 text-muted">
              <li>• Use a descriptive product name.</li>
              <li>• Add clear, high-quality product images.</li>
              <li>• Keep price and available stock accurate.</li>
              <li>• Select the most relevant category.</li>
              <li>• Publish only when the listing is ready.</li>
            </ul>
          </section>
        </aside>
      </form>
    </div>
  );
}
