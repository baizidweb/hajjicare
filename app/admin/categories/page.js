import CategoryManager from "@/components/admin/categories/CategoryManager";
import { getAdminCategories } from "@/services/category/category-service";

export const metadata = { title: "Categories | HajjiCare" };

export default async function CategoriesPage() {
  const categories = await getAdminCategories();
  return <CategoryManager categories={categories} />;
}
