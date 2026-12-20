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
      { label: "Track Your Order", href: "/track-order" },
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

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t-2 border-[#C8A96B] bg-[#082F25] text-white">
      <div className="store-container">
        <div className="grid grid-cols-2 gap-x-5 gap-y-9 py-10 sm:gap-x-8 sm:py-12 md:grid-cols-4 md:gap-x-7 md:gap-y-10 lg:gap-x-10 lg:py-14 xl:grid-cols-[minmax(0,1.8fr)_repeat(4,minmax(0,1fr))] xl:gap-x-12">
          <div className="col-span-2 min-w-0 md:col-span-4 xl:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-3xl font-bold tracking-tight text-white transition-colors hover:text-[#E2C991] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E2C991]"
            >
              <span>{APP_CONFIG.name}</span>
              <span aria-hidden="true" className="mt-1 h-2 w-2 rounded-full bg-[#C8A96B]" />
            </Link>

            <p className="mt-4 max-w-sm text-base leading-7 text-white/70">
              Thoughtfully selected essentials for your Hajj and Umrah journey.
              Wherever your journey takes you, let us help you prepare with
              confidence and care.
            </p>

            <div className="mt-6 border-l-2 border-[#C8A96B] pl-4">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#E2C991]">
                Your journey matters
              </p>
              <p className="mt-1 text-sm leading-6 text-white/65">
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
              <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#E2C991]">
                {group.title}
              </h2>
              <ul className="mt-5 space-y-3">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-flex max-w-full text-[15px] leading-6 text-white/70 transition-colors duration-200 hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2C991]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col gap-4 border-t border-white/15 py-5 text-sm text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {currentYear} {APP_CONFIG.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              href="/page/privacy-policy"
              className="transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2C991]"
            >
              Privacy
            </Link>
            <Link
              href="/page/terms"
              className="transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2C991]"
            >
              Terms
            </Link>
            <span className="text-[#C8A96B]">Made with care for your sacred journey.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
