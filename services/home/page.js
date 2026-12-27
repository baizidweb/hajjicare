import { getActiveCategories } from "@/services/category/management";
import { getProductListing } from "@/services/product/listing";
import { getFeaturedProducts } from "@/services/product/queries";
import { getHomeProductGrid, getLatestTestimonials } from "@/services/home/queries";

export async function getHomePageData(visibleCount = 10) {
  const categories = await getActiveCategories();
  const rootCategories = categories.filter((item) => !item.parent).slice(0, 8);
  const productCategories = rootCategories.slice(0, 4);
  const offerCategory =
    rootCategories.find((item) => /hajj|umrah/i.test(item.name)) ||
    rootCategories[0];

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

  return {
    heroProducts,
    rootCategories,
    offerCategory,
    categoryListings,
    productCategories,
    homeProducts,
    testimonials,
  };
}
