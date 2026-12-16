import Link from "next/link";
import { Facebook, Instagram, Mail, MapPin, Phone } from "lucide-react";

const informationLinks = [
  { label: "About Us", href: "/page/about" },
  { label: "Contact Us", href: "/page/contact" },
];

const supportLinks = [
  { label: "Order Tracking", href: "/track/order" },
  { label: "My Account", href: "/account" },
  { label: "FAQs", href: "/page/faq" },
  { label: "Customer Support", href: "/page/support" },
];

const policyLinks = [
  { label: "Shipping & Delivery", href: "/page/shipping" },
  { label: "Returns & Refunds", href: "/page/returns" },
  { label: "Privacy Policy", href: "/page/privacy" },
  { label: "Terms & Conditions", href: "/page/terms" },
];

function FooterLinkList({ title, links }) {
  return (
    <div className="min-w-0">
      <h2 className="text-sm font-semibold tracking-wide text-[var(--store-accent)]">{title}</h2>
      <ul className="mt-4 space-y-3 text-sm text-white/70 sm:mt-5">
        {links.map((link) => (
          <li key={link.href + link.label}>
            <Link href={link.href} className="break-words transition-colors hover:text-white">{link.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function StorefrontFooter({ categories = [] }) {
  const shopLinks = categories.filter((category) => category.showInFooter !== false).slice(0, 8).map((category) => ({
    label: category.name,
    href: `/collections/${category.slug}`,
  }));

  return (
    <footer className="mt-20 bg-[#082f27] text-white">
      <div className="store-container grid grid-cols-2 gap-x-5 gap-y-9 py-10 sm:gap-x-8 sm:gap-y-12 sm:py-12 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10 lg:py-14 xl:gap-x-10 xl:py-16">
        <div className="col-span-2 min-w-0 lg:col-span-4">
          <Link href="/" className="text-2xl font-semibold tracking-tight">HajjiCare</Link>
          <p className="mt-4 max-w-xs text-sm leading-7 text-white/70">Thoughtfully selected essentials to support your Hajj, Umrah and everyday Islamic living.</p>
          <div className="mt-5 space-y-4 text-sm text-white/70 sm:mt-6">
            <p className="flex min-w-0 items-start gap-3"><MapPin size={17} className="mt-0.5 shrink-0 text-[var(--store-accent)]" />Bangladesh</p>
            {process.env.NEXT_PUBLIC_SUPPORT_PHONE ? <a href={`tel:${process.env.NEXT_PUBLIC_SUPPORT_PHONE}`} className="flex min-w-0 items-center gap-3 break-all transition-colors hover:text-white"><Phone size={17} className="shrink-0 text-[var(--store-accent)]" />{process.env.NEXT_PUBLIC_SUPPORT_PHONE}</a> : null}
            {process.env.NEXT_PUBLIC_SUPPORT_EMAIL ? <a href={`mailto:${process.env.NEXT_PUBLIC_SUPPORT_EMAIL}`} className="flex min-w-0 items-center gap-3 break-all transition-colors hover:text-white"><Mail size={17} className="shrink-0 text-[var(--store-accent)]" />{process.env.NEXT_PUBLIC_SUPPORT_EMAIL}</a> : null}
          </div>
          {(process.env.NEXT_PUBLIC_FACEBOOK_URL || process.env.NEXT_PUBLIC_INSTAGRAM_URL) ? <div className="mt-6 flex gap-3">
            {process.env.NEXT_PUBLIC_FACEBOOK_URL ? <a href={process.env.NEXT_PUBLIC_FACEBOOK_URL} target="_blank" rel="noreferrer" aria-label="Facebook" className="grid size-9 place-items-center rounded-lg border border-white/20 transition-colors hover:bg-white/10"><Facebook size={17} /></a> : null}
            {process.env.NEXT_PUBLIC_INSTAGRAM_URL ? <a href={process.env.NEXT_PUBLIC_INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label="Instagram" className="grid size-9 place-items-center rounded-lg border border-white/20 transition-colors hover:bg-white/10"><Instagram size={17} /></a> : null}
          </div> : null}
        </div>
        <FooterLinkList title="INFORMATION" links={informationLinks} />
        <FooterLinkList title="SHOP BY" links={shopLinks.length ? shopLinks : [{ label: "All Products", href: "/products" }]} />
        <FooterLinkList title="SUPPORT" links={supportLinks} />
        <FooterLinkList title="CONSUMER POLICY" links={policyLinks} />
      </div>
      <div className="border-t border-white/10">
        <div className="store-container flex flex-col gap-2 py-5 text-xs leading-5 text-white/55 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p>© {new Date().getFullYear()} HajjiCare. All rights reserved.</p>
          <p>Made with care for every pilgrim.</p>
        </div>
      </div>
    </footer>
  );
}
