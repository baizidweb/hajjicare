"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Heart,
  PackageCheck,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import { useCart } from "@/components/store/cart/CartProvider";

function formatPrice(value) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function StatCard({ label, value, href, icon: Icon, description, isCurrency = false }) {
  return (
    <Link
      href={href}
      className="group flex min-w-0 flex-col rounded-md border border-border bg-surface p-4 transition-colors hover:border-primary sm:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="flex size-11 items-center justify-center rounded-md bg-primary-subtle text-primary">
          <Icon size={20} strokeWidth={1.8} />
        </span>
        <ArrowUpRight size={18} className="text-muted transition-colors group-hover:text-primary" />
      </div>
      <p className="mt-5 truncate text-subtitle font-semibold tabular-nums text-foreground sm:text-section-title">
        {isCurrency ? formatPrice(value) : Number(value || 0).toLocaleString("en-BD")}
      </p>
      <p className="mt-2 text-small font-semibold text-secondary">{label}</p>
      <p className="mt-1 text-small leading-5 text-muted">{description}</p>
    </Link>
  );
}

export default function AccountStats({ stats }) {
  const { itemCount } = useCart();

  const cards = [
    {
      label: "Total orders",
      value: stats.totalOrders,
      href: "/account/orders",
      icon: ShoppingBag,
      description: "All orders placed from your account",
    },
    {
      label: "Running orders",
      value: stats.runningOrders,
      href: "/account/orders",
      icon: PackageCheck,
      description: "Orders being processed or delivered",
    },
    {
      label: "Items in cart",
      value: itemCount,
      href: "/shop",
      icon: ShoppingBag,
      description: "Products currently in your cart",
    },
    {
      label: "Products in wishlist",
      value: stats.wishlistCount,
      href: "/account/wishlist",
      icon: Heart,
      description: "Products saved for later",
    },
    {
      label: "Amount spent",
      value: stats.amountSpent,
      href: "/account/orders",
      icon: Wallet,
      description: "Total value of non-cancelled orders",
      isCurrency: true,
    },
  ];

  return (
    <section aria-label="Account statistics" className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((item) => <StatCard key={item.label} {...item} />)}
    </section>
  );
}
