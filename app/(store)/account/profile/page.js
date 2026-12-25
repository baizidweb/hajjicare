import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getCustomerProfile } from "@/services/customer/account";
import { ProfileForm, PasswordForm } from "@/components/store/account/CustomerForms";

export const metadata = { title: "My profile | HajjiCare" };

export default async function ProfilePage() {
  const user = await getCurrentUser();
  const profile = await getCustomerProfile(user._id);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-store-foreground">Profile details</h2>
        <p className="mt-1 text-xs text-store-muted">Update the information connected to your HajjiCare account.</p>
      </div>
      <ProfileForm profile={profile} />
      {profile.authProviders.includes("password") ? <PasswordForm /> : null}
      <section className="rounded-lg border border-store-border bg-white p-5">
        <h3 className="text-sm font-semibold text-store-foreground">Connected sign-in methods</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {(profile.authProviders || []).map((provider) => (
            <span key={provider} className="rounded-full bg-store-background px-3 py-1.5 text-[11px] font-semibold capitalize text-store-text-secondary">{provider === "google" ? "Google" : "Email & password"}</span>
          ))}
        </div>
        <p className="mt-2 text-[11px] leading-5 text-store-muted">Your email address is used as your account identity. Contact support if you need to change it.</p>
      </section>
    </div>
  );
}
