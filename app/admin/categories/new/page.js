import { redirect } from "next/navigation";

export const metadata = { title: "Create Category | HajjiCare" };

export default function NewCategoryPage() {
  redirect("/admin/categories?action=create");
}
