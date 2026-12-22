"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Compass, House } from "lucide-react";

export default function AdminNotFound() {
  return (
    <section className="flex min-h-[calc(100vh-136px)] items-center justify-center py-10">
      <div className="w-full max-w-2xl text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-[#C8A96B]/35 bg-white text-[#0B5B3B]">
          <Compass className="size-7" strokeWidth={1.6} />
        </div>

        <p className="mt-7 text-xs font-bold uppercase tracking-[0.24em] text-[#0B5B3B]/65">
          HajjiCare Admin
        </p>

        <h2 className="mt-3 text-7xl font-bold tracking-tight text-[#0B5B3B] sm:text-8xl">
          404
        </h2>

        <h1 className="mt-4 text-xl font-semibold tracking-tight text-slate-800 sm:text-2xl">
          Page not found
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500 sm:text-base">
          The page you’re looking for may have been moved, removed, or is
          temporarily unavailable. Check the address or return to your dashboard.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/admin"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0B5B3B] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#084A30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5B3B] focus-visible:ring-offset-2 sm:w-auto"
          >
            <House className="size-4" />
            Back to dashboard
          </Link>

          <Link
            href="/"
            target="_blank"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:border-[#C8A96B] hover:text-[#0B5B3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5B3B] focus-visible:ring-offset-2 sm:w-auto"
          >
            Visit storefront
            <ArrowUpRight className="size-4" />
          </Link>
        </div>

        <Link
          href="/admin"
          className="mt-7 inline-flex items-center gap-2 text-xs font-medium text-slate-400 transition-colors hover:text-[#0B5B3B]"
        >
          <ArrowLeft className="size-3.5" />
          Return to admin home
        </Link>
      </div>
    </section>
  );
}
