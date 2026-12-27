import Header from "@/components/store/Header";
import Footer from "@/components/store/Footer";
import { CartProvider } from "@/components/store/cart/CartProvider";
import { getActiveCategories } from "@/services/category/management";
import { getCurrentUser } from "@/lib/auth/get-current-user";

export default async function StoreLayout({ children }) {
  const [records, currentUser] = await Promise.all([
    getActiveCategories(),
    getCurrentUser(),
  ]);

  const categories = records.map((category) => ({
    _id: category._id.toString(),
    name: category.name,
    slug: category.slug,
    parent: category.parent ? category.parent.toString() : null,
  }));

  return (
    <CartProvider>
      <Header
        categories={categories}
        currentUser={
          currentUser
            ? {
                name: currentUser.name,
                email: currentUser.email,
                role: currentUser.role,
              }
            : null
        }
      />
      <main>{children}</main>
      <Footer />
    </CartProvider>
  );
}
