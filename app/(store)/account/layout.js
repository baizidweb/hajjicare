import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import AccountShell from "@/components/store/account/AccountShell";

export const metadata = {
  title: {
    default: "My account | HajjiCare",
    template: "%s | HajjiCare",
  },
};

export default async function AccountLayout({ children }) {
  const user = await getCurrentUser();

  if (!user || user.role !== "user") {
    redirect("/login?redirect=%2Faccount");
  }

  return (
    <AccountShell
      customer={{
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      }}
    >
      {children}
    </AccountShell>
  );
}
