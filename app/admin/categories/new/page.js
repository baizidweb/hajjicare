import CategoryForm from "@/components/admin/categories/CategoryForm";
import { getAdminCategories } from "@/services/category/category-service";

export const metadata = { title: "Create Category | HajjiCare" };

export default async function NewCategoryPage() {
  const categories = await getAdminCategories();
  const rootCategories = categories.filter((category) => !category.parent);

  return <CategoryForm roots={rootCategories} />;
}
