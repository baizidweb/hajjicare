import Link from "next/link";
import { APP_CONFIG } from "@/config/app";

const footerGroups = [
  {
    title: "Explore",
    links: [
      { label: "Shop All", href: "/shop" },
      { label: "Hajj Essentials", href: "/shop" },
      { label: "Umrah Essentials", href: "/shop" },
      { label: "New Arrivals", href: "/shop" },
    ],
  },
  {
    title: "We’re Here to Help",
    links: [
      { label: "Support Center", href: "/page/support-center" },
      { label: "Frequently Asked Questions", href: "/page/faq" },
      { label: "My Account", href: "/account" },
    ],
  },
  {
    title: "Our Story",
    links: [
      { label: "About HajjiCare", href: "/page/about-us" },
      { label: "Our Journal", href: "/blogs" },
    ],
  },
  {
    title: "Information",
    links: [
      { label: "Shipping & Delivery", href: "/page/shipping" },
      { label: "Payment Information", href: "/page/payment" },
      { label: "Privacy Policy", href: "/page/privacy-policy" },
      { label: "Terms & Conditions", href: "/page/terms" },
    ],
  },
];

function BrandMark() {
  return (
    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-white text-primary transition-all duration-200 ease-out group-hover:scale-105 group-hover:bg-accent sm:size-11">
      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        fill="none"
        className="size-7"
      >
        <path
          d="M5.5 11.5 16 6l10.5 5.5v14H5.5v-14Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M5.5 11.5H26.5M5.5 15h21M12 15v10.5m8-10.5v10.5"
          stroke="var(--accent)"
          strokeWidth="1.6"
        />
        <path d="M14 25.5v-6h4v6" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="m16 3.5 1.1 1.7L19 6l-1.9.8L16 8.5l-1.1-1.7L13 6l1.9-.8L16 3.5Z"
          fill="var(--accent)"
        />
      </svg>
    </span>
  );
}

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t-2 border-accent bg-deep-green text-inverse">
      <div className="store-container">
        <div className="grid grid-cols-2 gap-x-6 gap-y-6 py-10 sm:gap-x-8 sm:py-12 md:grid-cols-4 md:gap-x-7 md:gap-y-6 lg:gap-x-10 lg:py-14 xl:grid-cols-6 xl:gap-x-10">
          <div className="col-span-2 min-w-0 md:col-span-4 xl:col-span-2">
            <Link
              href="/"
              aria-label={`${APP_CONFIG.name} home`}
              className="group inline-flex items-center gap-2.5 text-section-title font-bold tracking-tight text-inverse transition-colors hover:text-accent focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <BrandMark />
              <span>{APP_CONFIG.name}</span>
            </Link>

            <p className="mt-3 max-w-sm text-body leading-6 text-inverse/70">
              Thoughtfully selected essentials for your Hajj and Umrah journey.
              Wherever your journey takes you, let us help you prepare with
              confidence and care.
            </p>

            <div className="mt-5 border-l-2 border-accent pl-4">
              <p className="text-small font-semibold text-accent">
                Your journey matters
              </p>
              <p className="mt-1 text-small leading-6 text-inverse/65">
                A little more care in every detail.
              </p>
            </div>
          </div>

          {footerGroups.map((group) => (
            <nav
              key={group.title}
              aria-label={group.title}
              className="min-w-0"
            >
              <h2 className="text-body font-semibold text-accent">
                {group.title}
              </h2>
              <ul className="mt-4 space-y-2">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-flex max-w-full text-small font-normal leading-5 text-inverse/70 transition-colors duration-200 hover:text-inverse focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-white/15 py-4 text-small text-inverse/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {currentYear} {APP_CONFIG.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              href="/page/privacy-policy"
              className="transition-colors hover:text-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Privacy
            </Link>
            <Link
              href="/page/terms"
              className="transition-colors hover:text-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Terms
            </Link>
            <span className="text-accent">Made with care for your sacred journey.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
