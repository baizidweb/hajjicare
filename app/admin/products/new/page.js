import ProductForm from "@/components/admin/product/ProductForm";
import { getAdminProductFormOptions } from "@/services/product/product-admin-service";

export const metadata = { title: "Create Product | HajjiCare" };

export default async function NewProductPage() {
  const { categories, brands } = await getAdminProductFormOptions();
  return <ProductForm categories={categories} brands={brands} />;
}
