import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getCustomerAddresses } from "@/services/customer/account";
import { AddressManager } from "@/components/store/account/CustomerForms";

export const metadata = { title: "Saved addresses | HajjiCare" };

export default async function AddressesPage() {
  const user = await getCurrentUser();
  const addresses = await getCustomerAddresses(user._id);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-store-foreground">Saved addresses</h2>
        <p className="mt-1 text-xs text-store-muted">Manage where your Hajj, Umrah and everyday essentials should be delivered.</p>
      </div>
      <AddressManager addresses={addresses} />
    </div>
  );
}
