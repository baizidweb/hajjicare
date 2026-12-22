"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Compass,
  House,
  SearchX,
} from "lucide-react";

export default function AdminNotFound() {
  return (
    <section className="relative flex min-h-[calc(100svh-136px)] items-center justify-center overflow-hidden rounded-lg border border-[#0B5B3B]/10 bg-white px-5 py-12 sm:px-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0B5B3B] via-[#C8A96B] to-[#0B5B3B]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 size-80 rounded-full border border-[#0B5B3B]/[0.06]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 size-56 rounded-full border border-[#C8A96B]/20" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-24 size-80 rounded-full border border-[#0B5B3B]/[0.06]" />

      <div className="relative z-10 mx-auto w-full max-w-xl text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-lg border border-[#C8A96B]/40 bg-[#F7F8F5] text-[#0B5B3B]">
          <Compass className="size-6" strokeWidth={1.6} />
        </div>

        <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.28em] text-[#0B5B3B]/65">
          HajjiCare <span className="px-1.5 text-[#C8A96B]">/</span> Admin workspace
        </p>

        <div className="relative mt-2 inline-block">
          <span aria-hidden="true" className="select-none text-[104px] font-bold leading-none tracking-[-0.09em] text-[#0B5B3B] sm:text-[136px]">
            404
          </span>
          <span className="absolute -right-5 bottom-3 flex size-9 items-center justify-center rounded-full border-4 border-white bg-[#C8A96B] text-white sm:-right-7 sm:bottom-5 sm:size-11">
            <SearchX className="size-4 sm:size-5" strokeWidth={2} />
          </span>
        </div>

        <h1 className="mt-3 text-xl font-semibold tracking-tight text-[#17382A] sm:text-2xl">
          This page wandered off.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#66736B]">
          We couldn’t find the admin page you requested. It may have moved,
          been removed, or the address may be incorrect.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/admin"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0B5B3B] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#084A30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5B3B] focus-visible:ring-offset-2 sm:w-auto"
          >
            <House className="size-4" strokeWidth={1.9} />
            Back to dashboard
          </Link>

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#0B5B3B]/15 bg-white px-5 text-sm font-semibold text-[#0B5B3B] transition-colors hover:border-[#C8A96B] hover:bg-[#F7F8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5B3B] focus-visible:ring-offset-2 sm:w-auto"
          >
            Visit storefront
            <ArrowUpRight className="size-4" strokeWidth={1.9} />
          </Link>
        </div>

        <div className="mx-auto mt-9 flex max-w-sm items-center justify-center gap-3 border-t border-[#0B5B3B]/10 pt-5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#F7F8F5] text-[#0B5B3B]">
            <ArrowLeft className="size-4" />
          </span>
          <p className="text-left text-[11px] leading-5 text-[#66736B]">
            Need a fresh start?
            <Link href="/admin" className="ml-1 font-semibold text-[#0B5B3B] underline decoration-[#C8A96B] underline-offset-4 transition-colors hover:text-[#084A30]">
              Return to admin home
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
