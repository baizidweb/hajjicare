import StorefrontShell from "@/components/storefront/StorefrontShell";
export const metadata = { title: "About HajjiCare | HajjiCare" };
export default function InfoPage() {
  return (
    <StorefrontShell>
      <main className="store-container min-h-[55vh] py-12">
        <article className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-semibold">About HajjiCare</h1>
          <p className="mt-5 text-sm leading-7 text-neutral-600">
            HajjiCare brings together practical essentials for Hajj, Umrah and
            everyday Islamic living. Our goal is to make preparation simpler
            with carefully selected products.
          </p>
        </article>
      </main>
    </StorefrontShell>
  );
}
