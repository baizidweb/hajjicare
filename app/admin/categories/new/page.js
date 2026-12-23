import CategoryForm from "@/components/admin/categories/CategoryForm";
import { getAdminCategories } from "@/services/catalog/category-service";

export const metadata = { title: "Create Category | HajjiCare" };

export default async function NewCategoryPage() {
  const categories = await getAdminCategories();
  const roots = categories.filter((category) => !category.parent);

  return <CategoryForm roots={roots} />;
}
