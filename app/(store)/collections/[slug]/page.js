import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import { getProducts } from "@/services/productService";
import { getNavigationCategories } from "@/services/categoryService";
import ProductListing from "@/components/storefront/ProductListing";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  await connectDB();
  const category = await Category.findOne({ slug, isActive: true }).select("name description").lean();
  return {
    title: category ? `${category.name} | HajjiCare` : "Collection | HajjiCare",
    description: category?.description || `Explore ${category?.name || "HajjiCare"} products.`,
  };
}

export default async function CollectionPage({ params, searchParams }) {
  const { slug } = await params;
  const query = await searchParams;
  await connectDB();
  const category = await Category.findOne({ slug, isActive: true }).lean();
  if (!category) notFound();

  const filters = {
    search: String(query?.q || "").trim(),
    category: String(category._id),
    sort: String(query?.sort || "newest"),
    page: String(query?.page || "1"),
    minPrice: String(query?.minPrice || ""),
    maxPrice: String(query?.maxPrice || ""),
    inStock: query?.inStock === "1",
    featured: query?.featured === "1",
  };
  const [{ items, total, pages, page }, categories] = await Promise.all([
    getProducts({ ...filters, page: Number(filters.page) }),
    getNavigationCategories(100),
  ]);

  return <main><ProductListing action={`/collections/${slug}`} title={category.name} description={category.description || `Explore our ${category.name} collection.`} items={items} total={total} pages={pages} page={page} categories={categories} filters={filters} fixedCategory={String(category._id)} /></main>;
}
