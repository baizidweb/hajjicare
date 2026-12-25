import Link from "next/link";
import { Star } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getCustomerReviews } from "@/services/customer/account";

export const metadata = { title: "My reviews | HajjiCare" };

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-rose-50 text-rose-700",
};

export default async function CustomerReviewsPage() {
  const user = await getCurrentUser();
  const reviews = await getCustomerReviews(user._id);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-store-foreground">My reviews</h2>
        <p className="mt-1 text-xs text-store-muted">See the feedback you have shared about products.</p>
      </div>
      {reviews.length ? (
        <div className="space-y-3">
          {reviews.map((review) => (
            <article key={review._id} className="rounded-lg border border-store-border bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  {review.product ? <Link href={"/product/" + review.product.slug} className="text-xs font-semibold text-store-primary hover:underline">{review.product.name}</Link> : <p className="text-xs font-semibold text-store-muted">Product unavailable</p>}
                  {review.title ? <h3 className="mt-1 text-sm font-semibold text-store-foreground">{review.title}</h3> : null}
                </div>
                <span className={"rounded-full px-2.5 py-1 text-[10px] font-bold capitalize " + (statusStyles[review.status] || "bg-store-background text-store-muted")}>{review.status}</span>
              </div>
              <div className="mt-2 flex items-center gap-0.5 text-store-accent" aria-label={review.rating + " out of 5 stars"}>
                {Array.from({ length: 5 }, (_, index) => <Star key={index} size={13} fill={index < review.rating ? "currentColor" : "none"} />)}
              </div>
              <p className="mt-2 text-xs leading-6 text-store-text-secondary">{review.comment}</p>
              <p className="mt-3 text-[10px] text-store-muted">{review.createdAt ? new Date(review.createdAt).toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" }) : ""}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-store-border bg-white px-5 py-12 text-center">
          <Star size={22} className="mx-auto text-store-muted" />
          <h3 className="mt-3 text-sm font-semibold text-store-foreground">No reviews yet</h3>
          <p className="mt-1 text-xs text-store-muted">After an order is delivered, you can share your experience on the product page.</p>
          <Link href="/account/orders" className="mt-4 inline-flex text-xs font-semibold text-store-primary hover:underline">View your orders</Link>
        </div>
      )}
    </div>
  );
}
