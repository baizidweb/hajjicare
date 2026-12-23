import { notFound } from "next/navigation";
import CategoryForm from "@/components/admin/catalog/CategoryForm";
import { getAdminCategories } from "@/services/catalog/category-service";

export const metadata = { title: "Edit Category | HajjiCare" };

export default async function EditCategoryPage({ params }) {
  const { id } = await params;
  const categories = await getAdminCategories();
  const category = categories.find((item) => item._id === id);

  if (!category) notFound();

  const roots = categories.filter((item) => !item.parent);

  return <CategoryForm category={category} roots={roots} />;
}
