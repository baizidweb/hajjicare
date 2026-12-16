import { getProducts } from "@/services/productService";
import { getNavigationCategories } from "@/services/categoryService";
import ProductListing from "@/components/storefront/ProductListing";

export const metadata = {
  title: "Shop Hajj & Umrah Essentials | HajjiCare",
  description: "Browse Hajj and Umrah essentials with helpful filters and sorting at HajjiCare.",
};

export default async function ShopPage({ searchParams }) {
  const params = await searchParams;
  const filters = {
    search: String(params?.q || "").trim(),
    category: String(params?.category || ""),
    sort: String(params?.sort || "newest"),
    page: String(params?.page || "1"),
    minPrice: String(params?.minPrice || ""),
    maxPrice: String(params?.maxPrice || ""),
    inStock: params?.inStock === "1",
    featured: params?.featured === "1",
  };
  const [{ items, total, pages, page }, categories] = await Promise.all([
    getProducts({ ...filters, search: filters.search, page: Number(filters.page) }),
    getNavigationCategories(100),
  ]);

  return <main><ProductListing items={items} total={total} pages={pages} page={page} categories={categories} filters={filters} /></main>;
}
