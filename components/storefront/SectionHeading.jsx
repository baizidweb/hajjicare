import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function SectionHeading({ eyebrow, title, description, href, linkLabel = "View all" }) {
  return (
    <div className="mb-7 flex items-end justify-between gap-4">
      <div>
        {eyebrow ? <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#9a7840]">{eyebrow}</p> : null}
        <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">{title}</h2>
        {description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-500">{description}</p> : null}
      </div>
      {href ? <Link href={href} className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[var(--store-primary)] transition-colors hover:gap-3">{linkLabel}<ArrowRight size={16} /></Link> : null}
    </div>
  );
}
