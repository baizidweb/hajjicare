import Link from "next/link";
import { SITE_NAME } from "@/lib/constants/site";

export default function Header() {
  return (
    <header className="border-b border-store-border bg-store-surface">
      <div className="store-container flex min-h-16 items-center">
        <Link
          href="/"
          aria-label={`${SITE_NAME} home`}
          className="text-xl font-semibold tracking-tight text-store-primary transition-colors hover:text-store-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-primary"
        >
          {SITE_NAME}
        </Link>
      </div>
    </header>
  );
}
