import Link from "next/link";
import { ArrowLeft, PackageCheck } from "lucide-react";
import TrackOrderForm from "@/components/store/account/TrackOrderForm";

export const metadata = {
  title: "Track your order | HajjiCare",
  description: "Track your HajjiCare order using your order number and checkout mobile number.",
};

export default function TrackOrderPage() {
  return (
    <main className="min-h-[60vh] bg-store-background">
      <div className="store-container py-8 sm:py-12">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-store-muted hover:text-store-primary"><ArrowLeft size={14} /> Back to home</Link>
        <div className="mx-auto mb-6 mt-6 max-w-2xl text-center">
          <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-store-primary/[0.08] text-store-primary"><PackageCheck size={22} /></span>
          <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.18em] text-store-primary">HajjiCare delivery</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-store-foreground sm:text-3xl">Track your order</h1>
          <p className="mt-2 text-sm leading-6 text-store-muted">Get the latest update on your order with your order number and the mobile number used at checkout.</p>
        </div>
        <TrackOrderForm />
      </div>
    </main>
  );
}
