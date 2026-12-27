import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function SectionHeading({
  eyebrow,
  title,
  href,
  linkLabel = "View all",
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 sm:mb-7">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="flex items-center gap-2 text-small font-semibold text-primary">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
            />
            {eyebrow}
          </p>
        ) : null}

        <h2 className="mt-1.5 text-section-title font-semibold tracking-tight text-foreground">
          {title}
        </h2>
      </div>

      {href ? (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-small font-semibold text-primary transition-colors hover:border-primary hover:bg-primary-subtle hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {linkLabel}
          <ArrowRight
            size={16}
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
      ) : null}
    </div>
  );
}
