import ProductCard from "@/components/shared/ProductCard";
import SectionHeading from "@/components/store/home/SectionHeading";
import LoadMoreButton from "@/components/store/home/LoadMoreButton";

export default function JustForYouSection({
  products = [],
  total = 0,
  visibleCount = 10,
}) {
  if (!products.length) return null;

  return (
    <section id="just-for-you" className="mt-12 scroll-mt-24 sm:mt-16">
      <SectionHeading
        eyebrow="Picked for you"
        title="Just for you"
        linkLabel="View All products"
        href="/shop"
        
      />
      <div className="grid grid-cols-2 gap-x-3 gap-y-5 min-[480px]:grid-cols-3 sm:gap-x-4 sm:gap-y-6 lg:grid-cols-4 2xl:grid-cols-5">
        {products.map((product) => (
          <ProductCard
            key={String(product._id)}
            product={{ ...product, _id: String(product._id) }}
          />
        ))}
      </div>

      {total > visibleCount && visibleCount < 200 ? (
        <LoadMoreButton nextBatch={Math.floor(visibleCount / 10)} />
      ) : null}
    </section>
  );
}
