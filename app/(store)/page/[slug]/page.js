import { notFound } from "next/navigation";
import Image from "next/image";
import { connectDB } from "@/lib/mongodb";
import StorePage from "@/models/StorePage";

const staticPages = {
  about: {
    title: "About HajjiCare",
    description: "Learn about HajjiCare and our purpose.",
    sections: [
      { heading: "Our purpose", paragraphs: ["HajjiCare brings together practical essentials for Hajj, Umrah and everyday Islamic living. Our goal is to make preparation simpler with carefully selected products."] },
      { heading: "Our commitment", paragraphs: ["We aim to make it easier for pilgrims and families to find useful products in one place, with clear product information and dependable customer support."] },
    ],
  },
  contact: {
    title: "Contact Us",
    description: "Get in touch with HajjiCare customer support.",
    sections: [{ heading: "We're here to help", paragraphs: ["For product, delivery and order questions, contact our support team using the phone number or email published on this website."] }],
  },
  faq: {
    title: "Frequently Asked Questions",
    description: "Answers to common HajjiCare shopping and order questions.",
    sections: [
      { heading: "How can I place an order?", paragraphs: ["Choose your products, add them to your cart, and continue to checkout to submit your delivery information."] },
      { heading: "How can I track my order?", paragraphs: ["Open the Track Order page and enter your order number and the phone number used at checkout."] },
      { heading: "Which payment methods are available?", paragraphs: ["Cash on Delivery is currently available. Online payment will be enabled after payment gateway verification is complete."] },
      { heading: "How can I contact support?", paragraphs: ["Use the contact details published on the website or visit the Support page."] },
    ],
  },
  support: {
    title: "Customer Support",
    description: "Help with HajjiCare products, orders and delivery.",
    sections: [
      { heading: "Order assistance", paragraphs: ["For help with an existing order, keep your order number and checkout phone number ready before contacting support."] },
      { heading: "Product assistance", paragraphs: ["For product availability or details, contact the support team using the published contact information."] },
    ],
  },
  shipping: {
    title: "Shipping & Delivery",
    description: "HajjiCare shipping and delivery information.",
    sections: [{ heading: "Delivery across Bangladesh", paragraphs: ["Delivery charges are calculated at checkout. Current default charges are ৳70 inside Dhaka and ৳100 outside Dhaka. Delivery availability and charges should be confirmed at checkout."] }],
  },
  returns: {
    title: "Returns & Refunds",
    description: "HajjiCare returns and refund information.",
    sections: [{ heading: "Requesting a return", paragraphs: ["Please contact HajjiCare support before returning an item. Return eligibility and any applicable refund will be confirmed by the support team."] }],
  },
  privacy: {
    title: "Privacy Policy",
    description: "How HajjiCare handles customer information.",
    sections: [{ heading: "Customer information", paragraphs: ["Customer information is used to process orders, provide account services and respond to support requests. Publish the approved business privacy policy before accepting live orders."] }],
  },
  terms: {
    title: "Terms & Conditions",
    description: "Terms for using the HajjiCare website.",
    sections: [{ heading: "Using this website", paragraphs: ["By using this website, you agree to provide accurate information when creating an account or placing an order. The final approved terms should be published before launch."] }],
  },
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const staticPage = staticPages[slug];
  if (staticPage) return { title: `${staticPage.title} | HajjiCare`, description: staticPage.description };

  await connectDB();
  const page = await StorePage.findOne({ slug, status: "published" }).select("title seo").lean();
  return page
    ? { title: page.seo?.title || `${page.title} | HajjiCare`, description: page.seo?.description || "HajjiCare information page." }
    : { title: "Page not found | HajjiCare" };
}

export default async function StoreContentPage({ params }) {
  const { slug } = await params;
  const staticPage = staticPages[slug];

  if (staticPage) {
    return (
      <main className="store-container min-h-[60vh] py-12">
        <article className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-semibold">{staticPage.title}</h1>
          <div className="mt-8 space-y-8">
            {staticPage.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-xl font-semibold">{section.heading}</h2>
                <div className="mt-3 space-y-3">
                  {section.paragraphs.map((paragraph) => <p key={paragraph} className="text-sm leading-7 text-neutral-600">{paragraph}</p>)}
                </div>
              </section>
            ))}
          </div>
        </article>
      </main>
    );
  }

  await connectDB();
  const page = await StorePage.findOne({ slug, status: "published" }).lean();
  if (!page) notFound();

  return (
    <main className="store-container min-h-[60vh] py-12">
      <article className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-semibold">{page.title}</h1>
        <div className="mt-8 space-y-5">
          {page.blocks.map((block, index) => block.type === "heading"
            ? <h2 key={index} className="text-xl font-semibold">{block.content}</h2>
            : block.type === "image"
              ? <Image key={index} src={block.url} alt={block.content || ""} width={1200} height={800} className="h-auto max-w-full rounded-lg" />
              : block.type === "button"
                ? <a key={index} href={block.url} className="inline-flex rounded-lg bg-[var(--store-primary)] px-4 py-3 text-sm font-semibold text-white">{block.content}</a>
                : <p key={index} className="whitespace-pre-line text-sm leading-7 text-neutral-600">{block.content}</p>)}
        </div>
      </article>
    </main>
  );
}
