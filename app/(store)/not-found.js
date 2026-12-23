"use client";

import Link from "next/link";
import { ArrowLeft, Home, Search } from "lucide-react";

export default function StoreNotFound() {
  return (
    <div className="store-container flex min-h-[70vh] items-center justify-center py-16 sm:py-24">
      <section className="w-full max-w-3xl text-center">
        <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-store-accent">
          <span className="h-px w-7 bg-store-accent" />
          Error 404
          <span className="h-px w-7 bg-store-accent" />
        </p>

        <h1
          aria-label="404"
          className="mt-5 text-[clamp(7rem,22vw,15rem)] font-extrabold leading-[0.8] tracking-[-0.09em] text-store-primary"
        >
          404
        </h1>

        <div className="mx-auto mt-8 h-1 w-14 rounded-full bg-store-accent" />

        <h2 className="mt-7 text-2xl font-semibold tracking-tight text-store-foreground sm:text-3xl">
          We couldn’t find that page.
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-store-muted sm:text-base">
          The page may have moved, the link may be outdated, or the address may
          be incorrect. Let’s get you back to something useful.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-store-primary px-7 text-sm font-semibold text-white transition-colors hover:bg-brand-deep-green"
          >
            <Home size={16} />
            Back to home
          </Link>
          <Link
            href="/shop"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-store-border bg-white px-7 text-sm font-semibold text-store-foreground transition-colors hover:border-store-primary hover:text-store-primary"
          >
            <Search size={16} />
            Explore products
          </Link>
        </div>

        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-1.5 text-xs font-medium text-store-muted transition-colors hover:text-store-primary"
        >
          <ArrowLeft size={13} />
          Return to HajjiCare
        </Link>
      </section>
    </div>
  );
}
