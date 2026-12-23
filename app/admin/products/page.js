import ProductManager from "@/components/admin/product/ProductManager";
import { getAdminProducts } from "@/services/catalog/product-admin-service";

export const metadata = { title: "Products | HajjiCare" };

export default async function ProductsPage({ searchParams }) {
  const params = await searchParams;
  const data = await getAdminProducts({
    page: params?.page,
    query: params?.q,
    status: params?.status,
  });

  return <ProductManager {...data} />;
}
