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
        <div className="grid grid-cols-1 gap-x-8 gap-y-10 py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr] lg:gap-x-10 lg:py-16">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              href="/"
              className="inline-flex text-2xl font-bold tracking-tight text-store-primary transition-colors hover:text-store-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-primary"
            >
              {APP_CONFIG.name}
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-7 text-store-muted">
              Your trusted companion for thoughtfully selected Hajj, Umrah, and
              Islamic essentials. Prepare for your sacred journey with
              confidence and care.
            </p>

            <div className="mt-6 space-y-2 text-sm text-store-muted">
              <p>
                <span className="font-medium text-store-foreground">
                  Need help?
                </span>{" "}
                <Link
                  href="/page/support-center"
                  className="transition-colors hover:text-store-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-store-primary"
                >
                  Visit our support center
                </Link>
              </p>
              <p>
                <Link
                  href="/track-order"
                  className="font-medium text-store-primary underline-offset-4 transition-colors hover:text-store-accent hover:underline"
                >
                  Track your order
                </Link>
              </p>
            </div>
          </div>

          {footerGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-sm font-semibold text-store-foreground">
                {group.title}
              </h2>
              <ul className="mt-5 space-y-3">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-store-muted transition-colors hover:text-store-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-store-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-store-border py-5 text-sm text-store-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {currentYear} {APP_CONFIG.name}. All rights reserved.
          </p>
          <p>Made with care for your sacred journey.</p>
        </div>
      </div>
    </footer>
  );
}
