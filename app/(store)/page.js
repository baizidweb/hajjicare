import HeroSection from "@/components/store/home/HeroSection";
import FeaturedCategories from "@/components/store/home/FeaturedCategories";
import CategoryProductSection from "@/components/store/home/CategoryProductSection";
import HomeProductGrid from "@/components/store/home/HomeProductGrid";
import Testimonials from "@/components/store/home/Testimonials";
import { getActiveCategories } from "@/services/category/management";
import { getProductListing } from "@/services/product/listing";
import {
  getFeaturedProducts,
  getHomeProductGrid,
  getLatestTestimonials,
} from "@/services/product/queries";

export const metadata = {
  title: "HajjiCare | Hajj, Umrah & Islamic Essentials",
  description:
    "Shop thoughtfully selected Hajj, Umrah and Islamic lifestyle essentials at HajjiCare.",
};

export default async function Home({ searchParams }) {
  const params = await searchParams;
  const more = Math.min(
    Math.max(Number.parseInt(params?.more, 10) || 0, 0),
    19,
  );
  const visibleCount = (more + 1) * 10;
  const categories = await getActiveCategories();
  const rootCategories = categories.filter((item) => !item.parent).slice(0, 8);
  const offerCategory =
    rootCategories.find((item) => /hajj|umrah/i.test(item.name)) ||
    rootCategories[0];
  const productCategories = rootCategories.slice(0, 4);

  const [heroProducts, categoryListings, homeProducts, testimonials] =
    await Promise.all([
      getFeaturedProducts(4),
      Promise.all(
        productCategories.map((category) =>
          getProductListing({
            category: category.slug,
            limit: 8,
            sort: "featured",
          }),
        ),
      ),
      getHomeProductGrid(visibleCount),
      getLatestTestimonials(8),
    ]);

  return (
    <main className="bg-background">
      <div className="store-container pb-12 pt-5 sm:pb-16 sm:pt-8">

        <HeroSection products={heroProducts} offerCategory={offerCategory} />


        <FeaturedCategories categories={rootCategories} />

        {productCategories.map((category, index) => (
          <CategoryProductSection
            key={category.slug}
            category={category}
            products={categoryListings[index]?.products || []}
          />
        ))}

        <HomeProductGrid
          products={homeProducts.products}
          total={homeProducts.total}
          visibleCount={visibleCount}
        />
        
        <Testimonials testimonials={testimonials} />
      </div>
    </main>
  );
}
