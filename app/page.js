import { ArrowRight, BookOpen, HeartHandshake, PackageCheck } from "lucide-react";

const features = [
  {
    icon: PackageCheck,
    title: "Hajj & Umrah essentials",
    description: "A thoughtful collection of essentials for your sacred journey.",
  },
  {
    icon: BookOpen,
    title: "Islamic products",
    description: "Explore useful products selected for everyday Muslim life.",
  },
  {
    icon: HeartHandshake,
    title: "Care you can trust",
    description: "A simple, dependable shopping experience is our priority.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <a href="/" className="text-2xl font-bold tracking-tight text-emerald-900">
            HajjiCare
          </a>
          <span className="text-sm text-stone-500">Your journey, thoughtfully prepared.</span>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-24 md:grid-cols-[1.2fr_0.8fr] md:items-center">
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-800">
            Welcome to HajjiCare
          </p>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Prepare for your sacred journey with confidence.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-stone-600">
            Discover Hajj and Umrah essentials and carefully selected Islamic products,
            all in one place.
          </p>
          <a
            href="#what-we-offer"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-emerald-900 px-5 py-3 font-medium text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900"
          >
            Explore HajjiCare <ArrowRight size={18} />
          </a>
        </div>

        <div className="rounded-2xl border border-emerald-900/10 bg-emerald-950 p-8 text-white shadow-sm sm:p-10">
          <p className="text-sm font-medium text-emerald-200">A better-prepared journey</p>
          <p className="mt-5 text-3xl font-semibold leading-snug">
            Everything you need, with care in every detail.
          </p>
          <div className="mt-10 h-px bg-white/20" />
          <p className="mt-5 text-sm leading-6 text-emerald-100">
            HajjiCare is getting ready. Our store experience will be available here soon.
          </p>
        </div>
      </section>

      <section id="what-we-offer" className="border-t border-stone-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-800">
              What we offer
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight">Made for your journey</h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <article key={title} className="rounded-xl border border-stone-200 p-6">
                <Icon size={25} className="text-emerald-800" />
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-stone-200 px-5 py-8 text-center text-sm text-stone-500">
        © {new Date().getFullYear()} HajjiCare. All rights reserved.
      </footer>
    </main>
  );
}