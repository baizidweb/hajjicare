import InventoryManager from "@/components/admin/inventory/InventoryManager";
import { getAdminInventoryData } from "@/services/admin/inventory";

export const metadata = { title: "Inventory | HajjiCare" };

export default async function InventoryPage() {
  const data = await getAdminInventoryData();
  return <InventoryManager {...data} />;
}
