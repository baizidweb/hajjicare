import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import FAQAccordion from "@/components/storefront/FAQAccordion";
import { connectDB } from "@/lib/mongodb";
import StorePage from "@/models/StorePage";

const staticPages = {
  about: {
    title: "About HajjiCare",
    eyebrow: "OUR PURPOSE",
    description: "Thoughtful essentials for a more prepared Hajj and Umrah journey.",
    sections: [
      {
        heading: "A little more prepared, a little more at ease",
        paragraphs: [
          "HajjiCare is a dedicated online store for practical Hajj, Umrah and Islamic lifestyle essentials. We bring useful items together so pilgrims and their families can spend less time searching and more time preparing for the journey ahead.",
          "From travel accessories to everyday essentials, our focus is on clear product information, a straightforward shopping experience and helpful customer service.",
        ],
      },
      {
        heading: "What matters to us",
        bullets: [
          ["Useful selection", "We focus on products that serve a practical purpose before and during the journey."],
          ["Clear information", "Product details and prices should be easy to understand before you order."],
          ["Helpful support", "We aim to make it easier to get help with products, orders and delivery."],
        ],
      },
    ],
    cta: { title: "Preparing for your journey?", text: "Explore practical essentials selected for Hajj and Umrah.", label: "Explore products", href: "/" },
  },
  contact: {
    title: "Contact Us",
    eyebrow: "WE'RE HERE TO HELP",
    description: "Have a question about a product, order or delivery? Start here.",
    sections: [
      {
        heading: "How can we help?",
        paragraphs: [
          "Our support team can help with product information, order updates, delivery questions and general shopping assistance. For an existing order, please keep your order number and checkout phone number ready.",
          "Use the contact options published in the website header or footer. We do not display unverified phone numbers or email addresses on this page.",
        ],
      },
      {
        heading: "Before you contact us",
        bullets: [
          ["Order enquiry", "Share your order number and the phone number used at checkout."],
          ["Product enquiry", "Mention the product name or share its product page link."],
          ["Delivery enquiry", "Include your delivery area and order number, if already placed."],
        ],
      },
    ],
    cta: { title: "Already placed an order?", text: "Check the latest available status from the order tracking page.", label: "Track an order", href: "/track/order" },
  },
  faq: {
    title: "Frequently Asked Questions",
    eyebrow: "QUICK ANSWERS",
    description: "Helpful answers about shopping, payments, delivery and orders.",
    note: "Still have a question? Amader support team-ke message korun.",
    faqs: [
      { question: "How do I place an order?", answer: "Browse the store, open a product, choose the available options and add it to your cart. Open the cart drawer and continue to checkout to submit your delivery details." },
      { question: "Do I need an account to order?", answer: "You can browse products without signing in. If checkout requires an account for a particular payment or account feature, follow the prompt shown at checkout." },
      { question: "How can I track my order?", answer: "Visit Track Order and enter the order details requested on that page. For help, contact support with your order number." },
      { question: "What payment methods are available?", answer: "Cash on Delivery is available where shown at checkout. Any online payment option will be presented only when it is enabled for your order." },
      { question: "How much is delivery?", answer: "The current standard delivery charge is ৳70 inside Dhaka and ৳100 outside Dhaka. The final charge shown at checkout is the applicable amount for your order." },
      { question: "Can I change or cancel an order?", answer: "Contact support as soon as possible with your order number. A change or cancellation may depend on the order's fulfilment status." },
      { question: "What should I do if an item is damaged or incorrect?", answer: "Contact support promptly and share your order number with clear photos of the item and its packaging, where possible. The team will review the issue and guide you." },
    ],
    cta: { title: "Didn't find your answer?", text: "Our support team can help with order and product questions.", label: "Get support", href: "/page/support" },
  },
  support: {
    title: "Customer Support",
    eyebrow: "HOW CAN WE HELP?",
    description: "Guidance for product questions, order updates and delivery concerns.",
    sections: [
      {
        heading: "Order and delivery help",
        paragraphs: [
          "For an order enquiry, keep your order number and the phone number used at checkout ready. You can also use the Track Order page to check the status available for your order.",
          "If your parcel appears delayed or the delivery details need attention, contact us through the website's published contact options.",
        ],
      },
      {
        heading: "Product and after-sales help",
        paragraphs: [
          "If you need more information before ordering, share the product name or page link. If an item arrives damaged or differs from what you ordered, contact support with your order number and clear photos.",
        ],
      },
      {
        heading: "Make your request easier to resolve",
        bullets: [
          ["Order number", "Include it in every message about an existing order."],
          ["Relevant details", "Explain what happened and what outcome you need."],
          ["Photos, when relevant", "Attach clear photos for damaged, missing or incorrect items."],
        ],
      },
    ],
    cta: { title: "Need an order update?", text: "Open the tracking page to check your order.", label: "Track order", href: "/track/order" },
  },
  shipping: {
    title: "Shipping & Delivery",
    eyebrow: "DELIVERY INFORMATION",
    description: "What to know about delivery charges and receiving your HajjiCare order.",
    sections: [
      {
        heading: "Delivery coverage",
        paragraphs: [
          "HajjiCare accepts orders for delivery in Bangladesh where service is available. Please enter a complete and reachable delivery address, including area, district and a working contact number.",
        ],
      },
      {
        heading: "Standard delivery charges",
        rates: [["Inside Dhaka", "৳70"], ["Outside Dhaka", "৳100"]],
        paragraphs: [
          "These are the current standard charges configured for the store. The final delivery charge for your order is the amount displayed during checkout before you confirm the order.",
        ],
      },
      {
        heading: "Receiving your parcel",
        bullets: [
          ["Keep your phone reachable", "The delivery team may need to contact you to confirm directions or availability."],
          ["Check the parcel", "Check the parcel and items when it is handed over. Report any concern to support promptly."],
          ["Update address details", "Contact support as early as possible if your delivery information needs correction."],
        ],
      },
    ],
    cta: { title: "Want to know where your parcel is?", text: "Check the order status online.", label: "Track your order", href: "/track/order" },
  },
  returns: {
    title: "Returns & Refunds",
    eyebrow: "AFTER-SALES CARE",
    description: "How to contact us if something is not right with your order.",
    sections: [
      {
        heading: "Contact us before returning an item",
        paragraphs: [
          "If an item is damaged, incorrect or missing, contact HajjiCare support as soon as possible. Share your order number, a short description of the issue and clear photos where relevant. Please wait for return instructions before sending any item back.",
        ],
      },
      {
        heading: "Review and resolution",
        paragraphs: [
          "Our team will review the information and confirm the next step. Depending on the circumstances and applicable policy, a resolution may involve a replacement, return or refund. Eligibility is assessed for each case; a refund or replacement is not automatic.",
        ],
      },
      {
        heading: "Please keep these details",
        bullets: [
          ["Order number", "The reference for your purchase."],
          ["Item details", "The product name and quantity affected."],
          ["Supporting photos", "Clear photos of the item and packaging, if the issue is visible."],
        ],
      },
    ],
    cta: { title: "Need help with an order?", text: "Contact our support team with your order details.", label: "Contact support", href: "/page/contact" },
  },
  privacy: {
    title: "Privacy Policy",
    eyebrow: "YOUR PRIVACY",
    description: "A clear overview of how information is used when you shop with HajjiCare.",
    updated: "16 December 2026",
    sections: [
      {
        heading: "Information you provide",
        paragraphs: [
          "When you create an account, place an order or contact support, you may provide information such as your name, email address, phone number, delivery address and order details. You may also provide information in messages sent to our support team.",
        ],
      },
      {
        heading: "How we use information",
        bullets: [
          ["Order fulfilment", "To confirm, process, deliver and provide updates about your purchases."],
          ["Account services", "To provide sign-in, account and order-history features."],
          ["Customer support", "To respond to questions and resolve order-related issues."],
          ["Site operation and security", "To maintain the service, protect accounts and help prevent misuse."],
        ],
      },
      {
        heading: "Sharing and protection",
        paragraphs: [
          "Information may be shared with service providers involved in operating the store, processing payments or delivering orders, only as needed to provide the relevant service or meet legal obligations. We do not ask you to send passwords or one-time security codes to customer support.",
          "We use reasonable technical and organisational measures to protect information. No online service can guarantee absolute security, so please keep your account credentials private and use a secure device.",
        ],
      },
      {
        heading: "Your choices and policy updates",
        paragraphs: [
          "You may contact us to request correction of inaccurate account or delivery information. We may retain transaction records where needed for order servicing, accounting, security or legal compliance. This policy may be updated as the service changes; the latest version will be published on this page.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    eyebrow: "TERMS OF USE",
    description: "The basic terms for browsing and placing orders through HajjiCare.",
    updated: "16 December 2026",
    sections: [
      {
        heading: "Using the website",
        paragraphs: [
          "By accessing HajjiCare, you agree to use the website lawfully and provide accurate information when creating an account, contacting support or placing an order. You must not misuse the website, interfere with its operation or attempt unauthorised access.",
        ],
      },
      {
        heading: "Products, prices and availability",
        paragraphs: [
          "We aim to keep product descriptions, images, prices and availability accurate. Product appearance may vary slightly from images. An item is not reserved until an order is accepted, and we may contact you if a product or price needs clarification before fulfilment.",
        ],
      },
      {
        heading: "Orders and payment",
        paragraphs: [
          "Please review your cart, delivery address, contact number and order total before confirming. Order acceptance and fulfilment may depend on product availability and successful verification of the order details. Available payment methods are the options displayed at checkout.",
        ],
      },
      {
        heading: "Delivery, returns and support",
        paragraphs: [
          "Delivery charges and available service areas are shown during checkout. Delivery estimates, where provided, are indicative and may change due to operational or external factors. Return and refund requests are reviewed under the Returns & Refunds information published on this website.",
        ],
      },
      {
        heading: "Changes and contact",
        paragraphs: [
          "We may update website content, product information or these terms as the service evolves. The latest version will be published on this page. If you have a question about these terms or an order, contact HajjiCare through the published support channels.",
        ],
      },
    ],
  },
};

function StaticPage({ page }) {
  return (
    <main className="store-container py-8 sm:py-12">
      <article className="mx-auto max-w-5xl">
        <header className="rounded-lg border border-neutral-200 bg-neutral-50 px-5 py-8 sm:px-10 sm:py-12">
          <p className="text-xs font-semibold tracking-[0.18em] text-[var(--store-primary)]">{page.eyebrow}</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">{page.title}</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-neutral-600">{page.description}</p>
          {page.updated ? <p className="mt-5 text-xs text-neutral-500">Last updated: {page.updated}</p> : null}
        </header>

        {page.faqs ? (
          <>
            {page.note ? <p className="mt-5 text-sm text-neutral-500">{page.note}</p> : null}
            <FAQAccordion items={page.faqs} />
          </>
        ) : (
          <div className="mt-8 space-y-6">
            {page.sections.map((section) => (
              <section key={section.heading} className="rounded-lg border border-neutral-200 bg-white p-5 sm:p-8">
                <h2 className="text-xl font-semibold tracking-tight text-neutral-900">{section.heading}</h2>
                {section.paragraphs ? (
                  <div className="mt-5 space-y-5">
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph} className="text-sm leading-7 text-neutral-700">{paragraph}</p>
                    ))}
                  </div>
                ) : null}
                {section.bullets ? (
                  <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                    {section.bullets.map(([title, description]) => (
                      <li key={title} className="rounded-lg bg-neutral-50 p-4">
                        <h3 className="font-semibold text-neutral-900">{title}</h3>
                        <p className="mt-2 text-sm leading-6 text-neutral-600">{description}</p>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {section.rates ? (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {section.rates.map(([label, amount]) => (
                      <div key={label} className="flex items-center justify-between rounded-lg bg-neutral-50 p-4">
                        <p className="font-medium text-neutral-800">{label}</p>
                        <p className="text-xl font-bold text-[var(--store-primary)]">{amount}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </section>
            ))}
          </div>
        )}

        {page.cta ? (
          <aside className="mt-8 flex flex-col gap-5 rounded-lg bg-neutral-900 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h2 className="text-xl font-semibold">{page.cta.title}</h2>
              <p className="mt-3 text-sm text-neutral-300">{page.cta.text}</p>
            </div>
            <Link href={page.cta.href} className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[var(--store-primary)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:brightness-95">
              {page.cta.label}
            </Link>
          </aside>
        ) : null}
      </article>
    </main>
  );
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const staticPage = staticPages[slug];

  if (staticPage) {
    return {
      title: `${staticPage.title} | HajjiCare`,
      description: staticPage.description,
      alternates: { canonical: `/page/${slug}` },
    };
  }

  await connectDB();
  const page = await StorePage.findOne({ slug, status: "published" }).select("title seo").lean();

  return page
    ? {
        title: page.seo?.title || `${page.title} | HajjiCare`,
        description: page.seo?.description || "HajjiCare information page.",
        alternates: { canonical: `/page/${slug}` },
      }
    : { title: "Page not found | HajjiCare" };
}

export default async function StoreContentPage({ params }) {
  const { slug } = await params;
  const staticPage = staticPages[slug];

  if (staticPage) return <StaticPage page={staticPage} />;

  await connectDB();
  const page = await StorePage.findOne({ slug, status: "published" }).lean();
  if (!page) notFound();

  return (
    <main className="store-container py-8 sm:py-12">
      <article className="mx-auto max-w-3xl">
        <header className="rounded-lg border border-neutral-200 bg-neutral-50 p-6 sm:p-10">
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900">{page.title}</h1>
        </header>
        <div className="mt-8 space-y-5">
          {page.blocks.map((block, index) => block.type === "heading"
            ? <h2 key={index} className="text-xl font-semibold text-neutral-900">{block.content}</h2>
            : block.type === "image"
              ? <Image key={index} src={block.url} alt={block.content || ""} width={1200} height={800} className="h-auto max-w-full rounded-lg" />
              : block.type === "button"
                ? <a key={index} href={block.url} className="inline-flex rounded-lg bg-[var(--store-primary)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:brightness-95">{block.content}</a>
                : <p key={index} className="whitespace-pre-line text-sm leading-7 text-neutral-700">{block.content}</p>)}
        </div>
      </article>
    </main>
  );
}
