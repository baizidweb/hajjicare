"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import {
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
  const [recommend, setRecommend] = useState("");
  const [hoveredRating, setHoveredRating] = useState(0);
  const [state, formAction, isPending] = useActionState(
    submitProductReviewAction,
    initialReviewState
  );

  useEffect(() => {
    if (state.success) {
      setRating(0);
      setRecommend("");
    }
  }, [state]);

  const activeRating = hoveredRating || rating;

  return (
    <form action={formAction} className="rounded-md border border-store-border bg-white p-4 sm:p-5">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="rating" value={rating} />

      <div className="flex flex-col gap-0.5">
        <h3 className="text-sm font-semibold text-store-foreground">
          Share your experience
        </h3>
        <p className="text-[11px] leading-4 text-store-muted">
          Your feedback helps other customers make confident decisions.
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
                size={28}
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

      <fieldset className="mt-3">
        <legend className="text-xs font-semibold text-store-foreground">
          Would you recommend this product? <span className="text-store-danger">*</span>
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {[
            { value: "true", label: "Yes, I recommend it" },
            { value: "false", label: "No, I do not" },
          ].map((option) => (
            <label
              key={option.value}
              className={
                "inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition-colors " +
                (recommend === option.value
                  ? "border-store-primary bg-store-primary/[0.06] text-store-primary"
                  : "border-store-border text-store-text-secondary hover:border-store-primary/50")
              }
            >
              <input
                type="radio"
                name="recommend"
                value={option.value}
                required
                checked={recommend === option.value}
                onChange={(event) => setRecommend(event.target.value)}
                className="accent-store-primary"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-3">
        <label htmlFor="review-comment" className="text-xs font-semibold text-store-foreground">
          Your review <span className="text-store-danger">*</span>
        </label>
        <textarea
          id="review-comment"
          name="comment"
          required
          minLength={10}
          maxLength={2000}
          rows={4}
          placeholder="What did you like or dislike? How was the quality?"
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

      <div className="mt-5 flex flex-col gap-3 border-t border-store-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-[11px] leading-5 text-store-muted">
          Reviews are checked by our team before appearing publicly.
        </p>
        <button
          type="submit"
          disabled={isPending || rating === 0 || recommend === ""}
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

  return (
    <article className="border-b border-store-border py-5 last:border-b-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-store-foreground">
            {review.customerName}
          </p>
          <div className="mt-1.5">
            <RatingStars rating={review.rating} size={14} />
          </div>
        </div>
        <span className="text-[11px] text-store-muted">{date}</span>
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
  productId,
  productSlug,
  reviewSummary = {},
  reviews = [],
}) {
  const [activeTab, setActiveTab] = useState("description");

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
          <div className="mb-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-store-primary">
              Customer feedback
            </p>
            <h2 className="mt-0 text-base font-semibold leading-5 tracking-tight text-store-foreground sm:text-lg">
              Customer Reviews
            </h2>
            <p className="mt-0 text-[11px] leading-4 text-store-muted">
              Genuine customer feedback, published after our team reviews each submission.
            </p>
          </div>

          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <section className="rounded-md border border-store-border bg-white p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-store-muted">Average rating</p>
                  <div className="mt-1 flex items-end gap-2">
                    <span className="text-3xl font-bold leading-none tracking-tight text-store-foreground tabular-nums">
                      {averageRating.toFixed(1)}
                    </span>
                    <span className="pb-1 text-sm text-store-muted">/ 5</span>
                  </div>
                  <div className="mt-2">
                    <RatingStars rating={averageRating} size={18} />
                  </div>
                  <p className="mt-1.5 text-xs text-store-muted">
                    ({reviewCount} {reviewCount === 1 ? "Review" : "Reviews"})
                  </p>
                </div>
                <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-store-primary/[0.07] text-store-primary">
                  <MessageSquareText size={16} strokeWidth={1.6} />
                </div>
              </div>

              <div className="my-3 border-t border-store-border" />

              <div className="mb-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xl font-bold leading-none tracking-tight text-store-primary tabular-nums">
                    {recommendationTotal ? recommendationPercentage.toFixed(2) + "%" : "—"}
                  </span>
                  <span className="text-xs font-semibold text-store-foreground">
                    Recommended
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-store-muted">
                  {recommendationTotal
                    ? recommendedCount + " of " + recommendationTotal + " customers recommend"
                    : "No recommendation data yet"}
                </p>
                <div
                  className="mt-2 h-2 overflow-hidden rounded-full bg-store-border/70"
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
              </div>

              <div className="my-3 border-t border-store-border" />

              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-store-foreground">
                  Rating breakdown
                </h3>
                <span className="text-[11px] text-store-muted">By star</span>
              </div>
              <div className="space-y-2">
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
            <div className="flex items-center justify-between gap-3 border-b border-store-border py-4">
              <div>
                <h3 className="text-sm font-semibold text-store-foreground">
                  Customer feedback
                </h3>
                <p className="mt-0.5 text-[11px] text-store-muted">
                  Experiences shared by our customers
                </p>
              </div>
              <span className="shrink-0 rounded-md bg-store-primary/[0.07] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-store-primary">
                {reviewCount} reviews
              </span>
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
