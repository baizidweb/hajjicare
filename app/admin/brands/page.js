import BrandManager from "@/components/admin/brands/BrandManager";
import { getAdminBrands } from "@/services/brand/management";

export const metadata = { title: "Brands | HajjiCare" };

export default async function BrandsPage() {
  const brands = await getAdminBrands();
  return <BrandManager brands={brands} />;
}
