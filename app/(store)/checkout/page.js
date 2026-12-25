import CheckoutForm from "@/components/store/checkout/CheckoutForm";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getCustomerAddresses } from "@/services/customer/account";

export const metadata = { title: "Checkout | HajjiCare" };

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  const savedAddresses = user?.role === "user"
    ? await getCustomerAddresses(user._id)
    : [];

  return (
    <CheckoutForm
      savedAddresses={savedAddresses}
      currentUser={user?.role === "user" ? {
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      } : null}
    />
  );
}
