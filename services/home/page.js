import HomepageSection from "@/models/HomepageSection";
import StoreBanner from "@/models/StoreBanner";
import { getActiveCategories } from "@/services/category/management";
import { getProductListing } from "@/services/product/listing";
import { getActiveBrands } from "@/services/brand/management";
import { getHomeProductGrid, getLatestTestimonials } from "@/services/home/queries";

const DEFAULT_SECTION_NAMES = [
  "Women Ihram",
  "Umrah Essentials",
  "Travel Accessories",
  "Hajj Cosmetics",
  "Madina Dates",
];

function normalizeName(value = "") {
  return String(value).toLowerCase().replace(/[^a-z0-9]/g, "");
}

async function getHomepageSections(categories) {
  const configured = await HomepageSection.find({ isActive: true })
    .populate({
      path: "category",
      match: { isActive: true },
      select: "name slug parent",
    })
    .sort({ sortOrder: 1, _id: 1 })
    .lean();

  if (configured.length) {
    return configured
      .filter((item) => item.category)
      .map((item) => ({
        title: item.title || item.category.name,
        category: item.category,
        productLimit: item.productLimit || 8,
      }));
  }

  // Resolve the initial homepage sections from active database categories.
  return DEFAULT_SECTION_NAMES.map((name) => {
    const category = categories.find(
      (item) =>
        normalizeName(item.name) === normalizeName(name) ||
        normalizeName(item.slug) === normalizeName(name),
    );

    return category
      ? { title: name, category, productLimit: 8 }
      : null;
  }).filter(Boolean);
}

async function getHomepageBanners() {
  const banners = await StoreBanner.find({ isActive: true })
    .select("title placement image mobileImage alt href sortOrder")
    .sort({ sortOrder: 1, _id: 1 })
    .lean();

  return {
    heroBanners: banners.filter((banner) => banner.placement === "hero"),
    offerBanner: banners.find((banner) => banner.placement === "offer") || null,
    sectionBanner: banners.find((banner) => banner.placement === "section") || null,
  };
}

export async function getHomePageData(visibleCount = 10) {
  const categories = await getActiveCategories();
  const rootCategories = categories.filter((item) => !item.parent).slice(0, 8);

  const [homepageSections, banners, brands, homeProducts, testimonials] =
    await Promise.all([
      getHomepageSections(categories),
      getHomepageBanners(),
      getActiveBrands(12),
      getHomeProductGrid(visibleCount),
      getLatestTestimonials(8),
    ]);

  const categoryListings = await Promise.all(
    homepageSections.map((section) =>
      getProductListing({
        category: section.category.slug,
        limit: section.productLimit,
        sort: "featured",
      }),
    ),
  );

  return {
    rootCategories,
    homepageSections: homepageSections.map((section, index) => ({
      ...section,
      products: categoryListings[index]?.products || [],
    })),
    ...banners,
    brands,
    homeProducts,
    testimonials,
  };
}
