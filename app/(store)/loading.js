import { LoaderCircle } from "lucide-react";

export default function StoreLoading() {
  return (
    <main
      className="store-container flex min-h-[55vh] items-center justify-center py-16"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative flex size-16 items-center justify-center rounded-full border border-store-border bg-store-background">
          <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-store-primary" />
          <LoaderCircle size={25} strokeWidth={1.5} className="text-store-primary" />
        </div>
        <p className="mt-5 text-sm font-semibold text-store-foreground">
          Preparing your experience
        </p>
        <p className="mt-1.5 text-xs text-store-muted">
          Please wait while we load the page.
        </p>
      </div>
    </main>
  );
}
