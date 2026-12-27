import HeroSection from "@/components/store/home/HeroSection";
import FeaturedCategories from "@/components/store/home/FeaturedCategories";
import CategoryProductSection from "@/components/store/home/CategoryProductSection";
import JustForYouSection from "@/components/store/home/JustForYouSection";
import Testimonials from "@/components/store/home/Testimonials";
import { getHomePageData } from "@/services/home/page";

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
  const {
    heroProducts,
    rootCategories,
    offerCategory,
    categoryListings,
    productCategories,
    homeProducts,
    testimonials,
  } = await getHomePageData(visibleCount);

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

        <JustForYouSection
          products={homeProducts.products}
          total={homeProducts.total}
          visibleCount={visibleCount}
        />
        <Testimonials testimonials={testimonials} />
      </div>
    </main>
  );
}
