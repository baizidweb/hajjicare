export const metadata = { title: "My profile | HajjiCare" };

export default function ProfilePage() {
  return (
    <main className="store-container min-h-[50vh] py-12">
      <h1 className="text-2xl font-semibold tracking-tight text-store-foreground">My profile</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-store-muted">Manage your account details.</p>
    </main>
  );
}
