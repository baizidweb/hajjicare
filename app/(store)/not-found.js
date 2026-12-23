"use client";

import Link from "next/link";
import { ArrowLeft, Compass, Home, Search } from "lucide-react";

export default function StoreNotFound() {
  return (
    <main className="store-container flex min-h-[65vh] items-center justify-center py-16 sm:py-24">
      <section className="w-full max-w-2xl text-center">
        <div className="relative mx-auto mb-8 flex size-28 items-center justify-center rounded-full border border-store-border bg-store-background sm:size-32">
          <div className="absolute inset-2 rounded-full border border-dashed border-store-accent/60" />
          <Compass size={48} strokeWidth={1.25} className="text-store-primary sm:size-14" />
          <span className="absolute -right-1 top-3 flex size-9 items-center justify-center rounded-full border border-store-border bg-white text-xs font-bold text-store-accent">
            ?
          </span>
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-store-accent">
          Page not found
        </p>
        <h1 className="mt-3 text-5xl font-bold tracking-tight text-store-primary sm:text-7xl">
          404
        </h1>
        <h2 className="mt-4 text-xl font-semibold tracking-tight text-store-foreground sm:text-2xl">
          This page seems to have wandered off.
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-store-muted">
          The page may have moved, the link may be outdated, or the address may
          have been entered incorrectly. Let’s help you find your way back.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-store-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-deep-green"
          >
            <Home size={16} />
            Back to home
          </Link>
          <Link
            href="/shop"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-store-border bg-white px-6 text-sm font-semibold text-store-foreground transition-colors hover:border-store-primary hover:text-store-primary"
          >
            <Search size={16} />
            Explore products
          </Link>
        </div>

        <Link
          href="/"
          className="mt-7 inline-flex items-center gap-1.5 text-xs font-medium text-store-muted transition-colors hover:text-store-primary"
        >
          <ArrowLeft size={13} />
          Return to HajjiCare
        </Link>
      </section>
    </main>
  );
}
