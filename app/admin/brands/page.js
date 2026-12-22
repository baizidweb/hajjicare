import { Tags } from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export const metadata = { title: "Brands | HajjiCare" };

export default function BrandsPage() {
  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <AdminPageHeader
        eyebrow="Catalog management"
        title="Brands"
        description="Manage product brands and their storefront visibility."
        icon={Tags}
      />
      <section className="rounded-md border border-store-border bg-white px-5 py-8">
        <p className="text-sm font-medium text-store-foreground">Brand management is coming next.</p>
        <p className="mt-1 text-xs leading-5 text-store-muted">Your brand list and management tools will appear here.</p>
      </section>
    </div>
  );
}
