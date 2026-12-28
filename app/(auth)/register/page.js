import RegisterForm from "@/components/store/auth/RegisterForm";

export const metadata = { title: "Create account | HajjiCare" };

export default function RegisterPage() {
  return (
    <main className="  bg-background py-12">
      <RegisterForm />
    </main>
  );
}
