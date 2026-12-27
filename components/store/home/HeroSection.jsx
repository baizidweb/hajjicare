import HeroSlider from "@/components/store/home/HeroSlider";
import OfferBanner from "@/components/store/home/OfferBanner";

export default function HeroSection({ heroBanners = [], offerBanner }) {
  const hasSlider = heroBanners.length > 0;
  const hasOffer = Boolean(offerBanner?.image);

  if (!hasSlider && !hasOffer) return null;

  const hasBothBanners = hasSlider && hasOffer;

  return (
    <section
      className={`grid grid-cols-1 gap-4 ${hasBothBanners ? "lg:grid-cols-3" : "lg:grid-cols-1"}`}
    >
      <HeroSlider
        banners={heroBanners}
        className={hasBothBanners ? "lg:col-span-2" : "lg:col-span-1"}
      />
      <OfferBanner
        banner={offerBanner}
        className={hasBothBanners ? "lg:aspect-square" : "lg:aspect-auto"}
      />
    </section>
  );
}
