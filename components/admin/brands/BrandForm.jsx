"use client";

import { useActionState, useEffect, useState } from "react";
import { AlertCircle, Check, Image as ImageIcon, LoaderCircle, Tag } from "lucide-react";
import { useRouter } from "next/navigation";
import { saveBrandAction } from "@/actions/brand-actions";
import AdminFormModal from "@/components/shared/AdminFormModal";
import SlugField from "@/components/shared/SlugField";
import Input from "@/components/shared/form/Input";
import Textarea from "@/components/shared/form/Textarea";

const initialState = { success: false, message: "" };

export default function BrandForm({ brand = null, onClose }) {
  const [state, formAction, pending] = useActionState(saveBrandAction, initialState);
  const [name, setName] = useState(brand?.name || "");
  const [slug, setSlug] = useState(brand?.slug || "");
  const [logo, setLogo] = useState(brand?.logo || "");
  const [banner, setBanner] = useState(brand?.banner || "");
  const [logoFailed, setLogoFailed] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setLogoFailed(false);
  }, [logo]);

  useEffect(() => {
    if (state.success) {
      router.refresh();
      onClose?.();
    }
  }, [state, router, onClose]);

  return (
    <AdminFormModal
      eyebrow="Store management"
      title={brand ? "Edit brand" : "Create brand"}
      description={brand ? "Update the brand identity and catalog details." : "Create a brand identity for your product listings."}
      onClose={onClose}
      maxWidth="max-w-[680px]"
    >
      <form action={formAction} className="px-5 pb-5 sm:px-7 sm:pb-6">
        <Input type="hidden" name="brandId" value={brand?._id || ""} />

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_176px]">
          <div className="min-w-0 space-y-3.5">
            <div>
              <label htmlFor="brand-name" className="mb-1.5 block text-small font-semibold text-secondary">
                Brand name <span className="text-rose-500">*</span>
              </label>
              <Input
                id="brand-name"
                name="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                minLength={2}
                maxLength={100}
                placeholder="e.g. HajjiCare Essentials"
                className="h-10 w-full rounded-md border border-border bg-surface px-3 text-small text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
              />
              <p className="mt-1 text-small text-muted">Use the official brand or manufacturer name.</p>
            </div>

            <SlugField
              id="brand-slug"
              value={slug}
              onChange={setSlug}
              sourceValue={name}
              helperText="Auto-generated from the name. You can edit it."
              placeholder="hajjicare-essentials"
            />

            <div>
              <label htmlFor="brand-logo" className="mb-1.5 block text-small font-semibold text-secondary">
                Logo image URL <span className="font-normal text-muted">(optional)</span>
              </label>
              <Input
                id="brand-logo"
                name="logo"
                type="url"
                value={logo}
                onChange={(event) => setLogo(event.target.value)}
                placeholder="https://example.com/logo.webp"
                className="h-10 w-full rounded-md border border-border bg-surface px-3 text-small text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
              />
              <p className="mt-1 text-small leading-4 text-muted">A square PNG, WebP, or transparent logo works best.</p>
            </div>
          </div>

          <aside className="flex flex-col rounded-md border border-border bg-surface-muted p-3">
            <div className="flex items-center justify-between">
              <p className="text-small font-semibold text-foreground">Logo preview</p>
              <ImageIcon size={14} className="text-muted" />
            </div>
            <div className="mt-2 flex min-h-[132px] flex-1 items-center justify-center rounded-md border border-dashed border-border bg-surface p-3">
              {logo && !logoFailed ? (
                <img
                  src={logo}
                  alt={name ? `${name} logo preview` : "Brand logo preview"}
                  className="size-full max-h-[112px] object-contain"
                  onError={() => setLogoFailed(true)}
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted">
                  <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Tag size={21} />
                  </span>
                  <span className="text-small font-medium">{logoFailed ? "Unable to load logo" : "No logo added"}</span>
                </div>
              )}
            </div>
            <p className="mt-2 text-center text-small leading-4 text-muted">This image represents the brand in your store.</p>
          </aside>

          <div className="sm:col-span-2">
            <label htmlFor="brand-banner" className="mb-1.5 block text-small font-semibold text-secondary">Brand banner URL <span className="font-normal text-muted">(optional)</span></label>
            <Input id="brand-banner" name="banner" type="url" value={banner} onChange={(event) => setBanner(event.target.value)} placeholder="https://example.com/brand-banner.webp" className="h-10 w-full rounded-md border border-border bg-surface px-3 text-small text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle" />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="brand-description" className="mb-1.5 block text-small font-semibold text-secondary">
              Description <span className="font-normal text-muted">(optional)</span>
            </label>
            <Textarea
              id="brand-description"
              name="description"
              rows={3}
              maxLength={500}
              defaultValue={brand?.description || ""}
              placeholder="Write a short introduction about this brand..."
              className="w-full resize-y rounded-md border border-border bg-surface px-3 py-2.5 text-small leading-5 text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle"
            />
          </div>
          <div className="sm:col-span-2 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="brand-seo-title" className="mb-1.5 block text-small font-semibold text-secondary">SEO title <span className="font-normal text-muted">(optional)</span></label>
              <Input id="brand-seo-title" name="seoTitle" maxLength={70} defaultValue={brand?.seoTitle || ""} placeholder="Brand name | HajjiCare" className="h-10 w-full rounded-md border border-border bg-surface px-3 text-small text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle" />
            </div>
            <div>
              <label htmlFor="brand-seo-description" className="mb-1.5 block text-small font-semibold text-secondary">SEO description <span className="font-normal text-muted">(optional)</span></label>
              <Textarea id="brand-seo-description" name="seoDescription" rows={2} maxLength={160} defaultValue={brand?.seoDescription || ""} placeholder="Short brand page summary..." className="w-full resize-y rounded-md border border-border bg-surface px-3 py-2.5 text-small text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-subtle" />
            </div>
          </div>
        </div>

        {state.message && !state.success && (
          <p role="alert" className="mt-4 flex items-start gap-2 rounded-md border border-danger/20 bg-danger/10 px-3 py-2.5 text-small leading-5 text-danger">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            {state.message}
          </p>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="h-9 cursor-pointer rounded-md border border-border px-4 text-small font-semibold text-secondary transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-4 text-small font-semibold text-inverse transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? <LoaderCircle size={14} className="animate-spin" /> : <Check size={14} />}
            {pending ? "Saving..." : brand ? "Save changes" : "Create brand"}
          </button>
        </div>
      </form>
    </AdminFormModal>
  );
}
