import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/product/ProductForm";
import {
  getAdminProductById,
  getAdminProductFormOptions,
} from "@/services/product/product-admin-service";

export const metadata = { title: "Edit Product | HajjiCare" };

export default async function EditProductPage({ params }) {
  const { id } = await params;
  const [product, options] = await Promise.all([
    getAdminProductById(id),
    getAdminProductFormOptions(),
  ]);

  if (!product) notFound();

  return (
    <ProductForm
      product={product}
      categories={options.categories}
      brands={options.brands}
    />
  );
}
