import { redirect } from "next/navigation";

export const metadata = { title: "Edit Category | HajjiCare" };

export default async function EditCategoryPage({ params }) {
  const { id } = await params;
  redirect(`/admin/categories?action=edit&id=${encodeURIComponent(id)}`);
}
