import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function SectionHeading({
  eyebrow,
  title,
  href,
  linkLabel = "View all",
}) {
  return (
    <div className="mb-5 border-b border-border pb-3 flex items-end justify-between gap-4 sm:mb-6">
      <div>
        {eyebrow ? (
          <p className="text-small font-semibold text-primary">{eyebrow}</p>
        ) : null}
        <h2 className="mt-1 text-section-title font-bold tracking-tight text-foreground">
          {title}
        </h2>
      </div>

      {href ? (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-2 text-small font-semibold text-primary transition-colors hover:text-primary-hover"
        >
          {linkLabel}
          <ArrowRight size={16} />
        </Link>
      ) : null}
    </div>
  );
}
