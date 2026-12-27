import HeroSlider from "@/components/store/home/HeroSlider";
import OfferBanner from "@/components/store/home/OfferBanner";

export default function HeroSection({ heroBanners = [], offerBanner }) {
  if (!heroBanners.length && !offerBanner?.image) return null;

  return (
    <section className="home-hero-layout">
      <HeroSlider banners={heroBanners} />
      <OfferBanner banner={offerBanner} />
    </section>
  );
}
