"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpenText,
  CheckCircle2,
  MessageSquareText,
  Send,
  Star,
  ThumbsUp,
} from "lucide-react";
import { submitProductReviewAction } from "@/actions/review-actions";

const initialReviewState = {
  success: false,
  message: "",
};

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
    <div className="flex items-center gap-2">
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
      <span className="w-10 text-right text-xs tabular-nums text-store-muted">
        {Math.round(percentage)}%
      </span>
    </div>
  );
}

function ReviewForm({ productId, slug }) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [state, formAction, isPending] = useActionState(
    submitProductReviewAction,
    initialReviewState
  );

  useEffect(() => {
    if (state.success) {
      setRating(0);
    }
  }, [state]);

  const activeRating = hoveredRating || rating;

  return (
    <form action={formAction} className="rounded-md border border-store-border bg-white p-4 sm:p-5 lg:p-6">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="rating" value={rating} />

      <div className="flex flex-col gap-1">
        <h3 className="text-base font-semibold text-store-foreground">
          Submit Your Review
        </h3>
        <p className="text-xs leading-5 text-store-muted">
          Your email address will not be published. Required fields are marked *
        </p>
      </div>

      <fieldset className="mt-3">
        <legend className="text-xs font-semibold text-store-foreground">
          Your rating <span className="text-store-danger">*</span>
        </legend>
        <div className="mt-2 flex items-center gap-1" onMouseLeave={() => setHoveredRating(0)}>
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              aria-label={value + " star" + (value > 1 ? "s" : "")}
              aria-pressed={rating === value}
              onMouseEnter={() => setHoveredRating(value)}
              onFocus={() => setHoveredRating(value)}
              onBlur={() => setHoveredRating(0)}
              onClick={() => setRating(value)}
              className="rounded-sm p-1 text-store-accent transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-store-primary"
            >
              <Star
                size={22}
                strokeWidth={1.7}
                className={value <= activeRating ? "fill-store-accent" : "fill-transparent"}
              />
            </button>
          ))}
          <span className="ml-2 text-xs font-medium text-store-text-secondary">
            {["", "Poor", "Fair", "Good", "Very good", "Excellent"][activeRating] || "Select a rating"}
          </span>
        </div>
      </fieldset>

      <div className="mt-3">
        <label htmlFor="review-comment" className="text-xs font-semibold text-store-foreground">
          Write your opinion about the product <span className="text-store-danger">*</span>
        </label>
        <textarea
          id="review-comment"
          name="comment"
          required
          minLength={10}
          maxLength={2000}
          rows={5}
          placeholder="Share your experience with this product..."
          className="mt-2 w-full resize-y rounded-md border border-store-border bg-white px-3 py-3 text-sm leading-6 text-store-foreground outline-none transition-colors placeholder:text-store-muted focus:border-store-primary focus:ring-2 focus:ring-store-primary/10"
        />
        <p className="mt-1.5 text-[11px] text-store-muted">
          Please write at least 10 characters. Maximum 2,000 characters.
        </p>
      </div>

      {state.message ? (
        <div
          role="status"
          className={
            "mt-4 flex items-start gap-2 border px-3 py-3 text-xs leading-5 " +
            (state.success
              ? "border-store-success/20 bg-store-success/5 text-store-success"
              : "border-store-danger/20 bg-store-danger/5 text-store-danger")
          }
        >
          {state.success ? (
            <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
          ) : null}
          <span>{state.message}</span>
        </div>
      ) : null}

      {state.code === "UNAUTHENTICATED" ? (
        <p className="mt-3 text-xs text-store-text-secondary">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-store-primary underline-offset-4 hover:underline"
          >
            Sign in to continue
          </Link>
        </p>
      ) : null}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-[11px] leading-5 text-store-muted">
          Reviews are checked by our team before appearing publicly.
        </p>
        <button
          type="submit"
          disabled={isPending || rating === 0}
          className="inline-flex h-11 w-full shrink-0 sm:w-auto cursor-pointer items-center justify-center gap-2 rounded-md bg-store-primary px-5 text-xs font-semibold text-white transition-colors hover:bg-brand-deep-green disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Submitting..." : "Submit review"}
          <Send size={14} />
        </button>
      </div>
    </form>
  );
}

function CustomerReview({ review }) {
  const date = review.createdAt
    ? new Intl.DateTimeFormat("en-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(review.createdAt))
    : "";

  const customerName = review.customerName || "Verified customer";
  const initial = customerName.trim().charAt(0).toUpperCase() || "C";

  return (
    <article className="border-b border-store-border py-5 last:border-b-0">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-store-primary/[0.08] text-sm font-semibold text-store-primary">
            {initial}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-store-foreground">
              {customerName}
            </p>
            <div className="mt-1.5">
              <RatingStars rating={review.rating} size={14} />
            </div>
          </div>
        </div>
        <span className="shrink-0 pt-0.5 text-[11px] text-store-muted">{date}</span>
      </div>
      {review.title ? (
        <h4 className="mt-3 text-sm font-semibold text-store-foreground">
          {review.title}
        </h4>
      ) : null}
      <p className="mt-1.5 whitespace-pre-line text-sm leading-6 text-store-text-secondary">
        {review.comment}
      </p>
    </article>
  );
}

export default function ProductTabs({
  description,
  specifications = [],
  productId,
  productSlug,
  reviewSummary = {},
  reviews = [],
}) {
  const [activeTab, setActiveTab] = useState("description");

  useEffect(() => {
    if (window.location.hash === "#product-panel-reviews") setActiveTab("reviews");
  }, []);

  const reviewCount = Number(reviewSummary.reviewCount) || 0;
  const averageRating = Number(reviewSummary.averageRating) || 0;
  const ratingCounts = reviewSummary.ratingCounts || [];
  const recommendedCount = Number(reviewSummary.recommendedCount) || 0;
  const recommendationTotal = Number(reviewSummary.recommendationTotal) || 0;
  const recommendationPercentage =
    Number(reviewSummary.recommendationPercentage) || 0;

  const tabs = [
    { id: "description", label: "Description" },
    { id: "reviews", label: "Customer Reviews", count: reviewCount },
  ];

  return (
    <section className="mt-10 sm:mt-14">
      <div className="sticky top-20 z-30 border-y border-store-border bg-store-background/95 backdrop-blur-sm">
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
          className="py-7 sm:py-9"
        >
          <div className="max-w-4xl rounded-md border border-store-border bg-white p-5 sm:p-7">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-store-primary/[0.08] text-store-primary">
                <BookOpenText size={19} strokeWidth={1.7} />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-store-primary">
                  Product details
                </p>
                <h2 className="mt-1 text-lg font-semibold tracking-tight text-store-foreground sm:text-xl">
                  About this product
                </h2>
              </div>
            </div>
            <div className="mt-5 border-t border-store-border pt-5 whitespace-pre-line text-sm leading-7 text-store-text-secondary">
              {description || "More product information will be available soon."}
            </div>
            {specifications.length > 0 ? (
              <div className="mt-7">
                <h3 className="text-sm font-semibold text-store-foreground">Product specifications</h3>
                <dl className="mt-3 divide-y divide-store-border border-y border-store-border">
                  {specifications.map((item, index) => (
                    <div key={item._id || item.name + index} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-4 py-3 text-xs">
                      <dt className="font-medium text-store-muted">{item.name}</dt>
                      <dd className="break-words font-medium text-store-text-secondary">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        <div
          id="product-panel-reviews"
          role="tabpanel"
          aria-labelledby="product-tab-reviews"
          className="py-7 sm:py-9"
        >
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-store-primary">
                Customer experience
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-store-foreground sm:text-2xl">
                Customer Reviews
              </h2>
              <p className="mt-1 text-xs leading-5 text-store-muted">
                Honest feedback from customers who have shared their experience.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-store-border bg-white px-3 py-2 text-xs font-semibold text-store-text-secondary">
              <MessageSquareText size={14} className="text-store-primary" />
              {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
            </span>
          </div>

          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,calc(33.333%_+_50px))_minmax(0,1fr)]">
            <section className="rounded-md border border-store-border bg-white p-4 sm:p-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-store-muted">
                  Average rating
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="text-3xl font-bold leading-none tracking-tight text-store-foreground tabular-nums">
                    {averageRating.toFixed(1)}
                  </span>
                  <div className="space-y-1">
                    <RatingStars rating={averageRating} size={15} />
                    <p className="text-[11px] text-store-muted">
                      Based on {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="my-4 border-t border-store-border" />

              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold text-store-foreground">
                    Recommended
                  </h3>
                  <p className="mt-0.5 text-[11px] text-store-muted">
                    {recommendationTotal
                      ? recommendedCount + " of " + recommendationTotal + " customers"
                      : "No recommendation data yet"}
                  </p>
                </div>
                <span className="text-lg font-bold tabular-nums text-store-primary">
                  {recommendationTotal
                    ? recommendationPercentage.toFixed(2) + "%"
                    : "—"}
                </span>
              </div>
              {recommendationTotal ? (
                <div
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-store-border/70"
                  role="progressbar"
                  aria-label="Customers who recommend this product"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={recommendationPercentage}
                >
                  <div
                    className="h-full rounded-full bg-store-primary transition-[width] duration-500"
                    style={{ width: recommendationPercentage + "%" }}
                  />
                </div>
              ) : null}

              <div className="my-4 border-t border-store-border" />

              <div className="mb-3">
                <h3 className="text-xs font-semibold text-store-foreground">
                  Rating breakdown
                </h3>
                <p className="mt-0.5 text-[11px] text-store-muted">
                  Ratings by star
                </p>
              </div>
              <div className="space-y-2.5">
                {[5, 4, 3, 2, 1].map((rating) => {
                  const row = ratingCounts.find((item) => item.rating === rating);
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
            </section>

            <ReviewForm productId={productId} slug={productSlug} />
          </div>

          <section className="mt-5 rounded-md border border-store-border bg-white px-5 sm:px-6">
            <div className="flex items-center gap-2 border-b border-store-border py-4">
              <span className="flex size-8 items-center justify-center rounded-md bg-store-primary/[0.08] text-store-primary">
                <MessageSquareText size={16} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-store-foreground">
                  Customer feedback
                </h3>
                <p className="mt-0.5 text-[11px] text-store-muted">
                  Recent experiences shared by our customers
                </p>
              </div>
            </div>

            {reviews.length ? (
              <div>
                {reviews.map((review) => (
                  <CustomerReview key={review._id} review={review} />
                ))}
              </div>
            ) : (
              <div className="flex min-h-36 flex-col items-center justify-center py-8 text-center">
                <span className="flex size-11 items-center justify-center rounded-md bg-store-primary/[0.07] text-store-primary">
                  <MessageSquareText size={21} strokeWidth={1.6} />
                </span>
                <p className="mt-3 text-sm font-semibold text-store-foreground">
                  Be the first to review this product
                </p>
                <p className="mt-1 max-w-sm text-xs leading-5 text-store-muted">
                  There are no approved customer reviews yet. Share your experience above.
                </p>
              </div>
            )}
          </section>

          {reviewCount > 0 ? (
            <div className="mt-4 flex items-center gap-2 text-xs text-store-text-secondary">
              <ThumbsUp size={15} className="shrink-0 text-store-primary" />
              <span>Rating summary is calculated from approved customer reviews.</span>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
