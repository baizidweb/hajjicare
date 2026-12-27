import { Star, Quote } from "lucide-react";
import SectionCarousel from "@/components/store/home/SectionCarousel";
import SectionHeading from "@/components/store/home/SectionHeading";

export default function Testimonials({ testimonials = [] }) {
  if (!testimonials.length) return null;

  return (
    <section className="mt-12 sm:mt-16">
      <SectionHeading
        eyebrow="Customer stories"
        title="What our customers say"
      />
      <SectionCarousel
        ariaLabel="Customer testimonials"
        itemClassName="home-testimonial-carousel-item"
      >
        {testimonials.map((review) => (
          <article
            key={review._id}
            className="flex h-full min-h-56 flex-col rounded-md border border-border bg-surface p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1 text-accent">
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    size={15}
                    fill={index < review.rating ? "currentColor" : "none"}
                    strokeWidth={1.5}
                  />
                ))}
              </div>
              <Quote size={22} className="text-primary/50" />
            </div>

            {review.title ? (
              <h3 className="mt-4 text-body font-semibold text-foreground">
                {review.title}
              </h3>
            ) : null}
            <p className="mt-2 line-clamp-4 flex-1 text-small leading-6 text-secondary">
              “{review.comment}”
            </p>

            <div className="mt-5 border-t border-border-muted pt-4">
              <p className="text-small font-semibold text-foreground">
                {review.customerName}
              </p>
              {review.productName ? (
                <p className="mt-1 text-small text-muted">
                  Purchased: {review.productName}
                </p>
              ) : null}
            </div>
          </article>
        ))}
      </SectionCarousel>
    </section>
  );
}
