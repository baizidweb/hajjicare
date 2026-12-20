import Link from "next/link";
import { APP_CONFIG } from "@/config/app";

const footerGroups = [
  {
    title: "Shop",
    links: [
      { label: "All Products", href: "/shop" },
      { label: "Hajj Essentials", href: "/shop" },
      { label: "Umrah Essentials", href: "/shop" },
      { label: "New Arrivals", href: "/shop" },
    ],
  },
  {
    title: "Customer Service",
    links: [
      { label: "Contact Us", href: "/page/support-center" },
      { label: "FAQs", href: "/page/faq" },
      { label: "Track Your Order", href: "/track-order" },
      { label: "My Account", href: "/account" },
    ],
  },
  {
    title: "About HajjiCare",
    links: [
      { label: "Our Story", href: "/page/about-us" },
      { label: "Why HajjiCare", href: "/page/about-us" },
      { label: "Blogs", href: "/blogs" },
    ],
  },
  {
    title: "Policies",
    links: [
      { label: "Shipping Policy", href: "/page/shipping" },
      { label: "Payment Information", href: "/page/payment" },
      { label: "Privacy Policy", href: "/page/privacy-policy" },
      { label: "Terms & Conditions", href: "/page/terms" },
    ],
  },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-store-border bg-store-surface">
      <div className="store-container">
        <div className="grid grid-cols-2 gap-x-5 gap-y-7 py-7 sm:gap-x-8 sm:py-8 md:grid-cols-4 md:gap-y-8 lg:gap-x-10 xl:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))] xl:gap-x-12">
          <div className="col-span-2 min-w-0 md:col-span-4 xl:col-span-1">
            <Link
              href="/"
              className="inline-flex text-2xl font-bold tracking-tight text-store-primary transition-colors hover:text-store-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-primary"
            >
              {APP_CONFIG.name}
            </Link>

            <p className="mt-3 max-w-2xl text-base leading-6 text-store-muted">
              Your trusted companion for thoughtfully selected Hajj, Umrah, and
              Islamic essentials. Prepare for your sacred journey with
              confidence and care.
            </p>

            <div className="mt-4 flex flex-col gap-2 text-base leading-6 text-store-muted sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-1">
              <p>
                <span className="font-semibold text-store-foreground">
                  Need help?
                </span>{" "}
                <Link
                  href="/page/support-center"
                  className="underline decoration-store-border underline-offset-4 transition-colors hover:text-store-primary hover:decoration-store-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-store-primary"
                >
                  Visit our support center
                </Link>
              </p>
              <Link
                href="/track-order"
                className="w-fit font-semibold text-store-primary underline-offset-4 transition-colors hover:text-store-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-store-primary"
              >
                Track your order
              </Link>
            </div>
          </div>

          {footerGroups.map((group) => (
            <nav
              key={group.title}
              aria-label={group.title}
              className="min-w-0"
            >
              <h2 className="text-sm font-bold uppercase tracking-wide text-store-foreground">
                {group.title}
              </h2>
              <ul className="mt-3 space-y-2">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-flex max-w-full text-base leading-6 text-store-muted transition-colors hover:text-store-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-store-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col gap-2 border-t border-store-border py-4 text-sm leading-5 text-store-muted sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p>
            © {currentYear} {APP_CONFIG.name}. All rights reserved.
          </p>
          <p>Made with care for your sacred journey.</p>
        </div>
      </div>
    </footer>
  );
}
