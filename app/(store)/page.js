import HeroSection from "@/components/store/home/HeroSection";
import FeaturedCategories from "@/components/store/home/FeaturedCategories";
import CategoryProductSection from "@/components/store/home/CategoryProductSection";
import SectionBanner from "@/components/store/home/SectionBanner";
import JustForYouSection from "@/components/store/home/JustForYouSection";
import Testimonials from "@/components/store/home/Testimonials";
import OurBrands from "@/components/store/home/OurBrands";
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
    heroBanners,
    offerBanner,
    sectionBanner,
    rootCategories,
    homepageSections,
    brands,
    homeProducts,
    testimonials,
  } = await getHomePageData(visibleCount);

  return (
    <main className="bg-background">
      <div className="store-container pb-12 pt-5 sm:pb-16 sm:pt-8">
        <HeroSection
          heroBanners={heroBanners}
          offerBanner={offerBanner}
        />
        <FeaturedCategories categories={rootCategories} />

        {homepageSections.slice(0, 3).map((section) => (
          <CategoryProductSection key={String(section.category._id)} section={section} />
        ))}

        <SectionBanner banner={sectionBanner} />

        {homepageSections.slice(3).map((section) => (
          <CategoryProductSection key={String(section.category._id)} section={section} />
        ))}

        <OurBrands brands={brands} />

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
