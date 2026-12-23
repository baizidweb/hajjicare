"use client";

import { useState } from "react";
import { MessageSquareText, Star, ThumbsUp } from "lucide-react";

function RatingStars({ rating, size = 15 }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={rating + " out of 5 stars"}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          strokeWidth={1.8}
          className={
            star <= Math.round(rating)
              ? "fill-store-accent text-store-accent"
              : "text-store-border"
          }
        />
      ))}
    </div>
  );
}

function RatingBar({ rating, count, total }) {
  const percentage = total ? (count / total) * 100 : 0;

  return (
    <div className="flex items-center gap-3">
      <span className="w-3 text-xs font-medium tabular-nums text-store-text-secondary">
        {rating}
      </span>
      <Star size={12} className="shrink-0 fill-store-accent text-store-accent" />
      <div
        className="h-2 flex-1 overflow-hidden rounded-full bg-store-border/70"
        role="progressbar"
        aria-label={rating + " star reviews"}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={count}
      >
        <div
          className="h-full rounded-full bg-store-accent transition-[width] duration-500"
          style={{ width: percentage + "%" }}
        />
      </div>
      <span className="w-7 text-right text-xs tabular-nums text-store-muted">
        {count}
      </span>
    </div>
  );
}

export default function ProductTabs({
  description,
  reviewSummary = {},
}) {
  const [activeTab, setActiveTab] = useState("description");

  const reviewCount = Number(reviewSummary.reviewCount) || 0;
  const averageRating = Number(reviewSummary.averageRating) || 0;
  const ratingCounts = reviewSummary.ratingCounts || [];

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
          <div className="mb-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-store-primary">
              Customer feedback
            </p>
            <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-store-foreground sm:text-2xl">
              Customer Reviews
            </h2>
            <p className="mt-1 text-sm text-store-muted">
              Customer feedback shared for this product and approved by our team.
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)]">
            <div className="flex flex-col justify-center border border-store-border bg-white p-5 sm:p-6">
              <p className="text-xs font-medium text-store-muted">
                Overall rating
              </p>
              <div className="mt-2 flex items-end gap-2">
                <span className="text-5xl font-bold leading-none tracking-tight text-store-foreground tabular-nums">
                  {averageRating.toFixed(1)}
                </span>
                <span className="pb-1 text-sm text-store-muted">/ 5</span>
              </div>
              <div className="mt-3">
                <RatingStars rating={averageRating} size={18} />
              </div>
              <p className="mt-3 text-xs text-store-muted">
                Based on {reviewCount} approved{" "}
                {reviewCount === 1 ? "review" : "reviews"}
              </p>
            </div>

            <div className="border border-store-border bg-white p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-store-foreground">
                  Rating breakdown
                </h3>
                <span className="text-[11px] text-store-muted">
                  {reviewCount} total
                </span>
              </div>

              <div className="space-y-3">
                {[5, 4, 3, 2, 1].map((rating) => {
                  const row = ratingCounts.find(
                    (item) => item.rating === rating
                  );

                  return (
                    <RatingBar
                      key={rating}
                      rating={rating}
                      count={row?.count || 0}
                      total={reviewCount}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {reviewCount === 0 ? (
            <div className="mt-4 flex min-h-44 flex-col items-center justify-center border border-dashed border-store-border bg-white px-5 py-8 text-center">
              <span className="flex size-11 items-center justify-center rounded-full bg-store-primary/[0.07] text-store-primary">
                <MessageSquareText size={21} strokeWidth={1.6} />
              </span>
              <p className="mt-3 text-sm font-semibold text-store-foreground">
                Be the first to review this product
              </p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-store-muted">
                There are no approved customer reviews yet. Once customers share
                their experience, their ratings will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-2 border border-store-border bg-white px-4 py-3 text-xs text-store-text-secondary">
              <ThumbsUp size={15} className="shrink-0 text-store-primary" />
              <span>
                Rating summary is calculated from approved customer reviews.
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
