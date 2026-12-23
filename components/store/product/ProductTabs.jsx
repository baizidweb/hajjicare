"use client";

import { useState } from "react";
import { MessageSquareText, Star } from "lucide-react";

export default function ProductTabs({
  description,
  reviewCount = 0,
}) {
  const [activeTab, setActiveTab] = useState("description");

  const tabs = [
    { id: "description", label: "Description" },
    {
      id: "reviews",
      label: "Customer Reviews",
      count: reviewCount,
    },
  ];

  return (
    <section className="mt-10 sm:mt-14">
      <div className="sticky top-20 z-30 border-b border-store-border bg-store-background/95 backdrop-blur-sm">
        <div className="flex gap-7 sm:gap-10" role="tablist" aria-label="Product information">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                id={"product-tab-" + tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={"product-panel-" + tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={
                  "relative flex cursor-pointer items-center gap-2 py-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary focus-visible:ring-offset-2 " +
                  (isActive
                    ? "text-store-primary"
                    : "text-store-muted hover:text-store-foreground")
                }
              >
                {tab.label}
                {tab.id === "reviews" ? (
                  <span className="rounded-sm bg-store-primary/[0.08] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-store-primary">
                    {tab.count}
                  </span>
                ) : null}
                <span
                  className={
                    "absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-store-primary transition-opacity " +
                    (isActive ? "opacity-100" : "opacity-0")
                  }
                />
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === "description" ? (
        <div
          id="product-panel-description"
          role="tabpanel"
          aria-labelledby="product-tab-description"
          className="max-w-4xl py-7"
        >
          <h2 className="text-lg font-semibold text-store-foreground">
            Product Description
          </h2>
          <div className="mt-3 whitespace-pre-line text-sm leading-7 text-store-text-secondary">
            {description || "More product information will be available soon."}
          </div>
        </div>
      ) : (
        <div
          id="product-panel-reviews"
          role="tabpanel"
          aria-labelledby="product-tab-reviews"
          className="py-7"
        >
          <div className="flex items-center gap-2">
            <Star size={18} className="text-store-accent" />
            <h2 className="text-lg font-semibold text-store-foreground">
              Customer Reviews
            </h2>
            <span className="text-sm tabular-nums text-store-muted">
              ({reviewCount})
            </span>
          </div>

          {reviewCount === 0 ? (
            <div className="mt-5 flex min-h-36 flex-col items-center justify-center border border-dashed border-store-border bg-white px-5 py-8 text-center">
              <MessageSquareText size={25} className="text-store-muted" strokeWidth={1.5} />
              <p className="mt-3 text-sm font-semibold text-store-foreground">
                No reviews yet
              </p>
              <p className="mt-1 text-xs text-store-muted">
                Customer reviews will appear here after they are approved.
              </p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-store-text-secondary">
              {reviewCount} approved customer {reviewCount === 1 ? "review" : "reviews"}.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
