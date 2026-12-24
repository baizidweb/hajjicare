import Header from "@/components/store/Header";
import Footer from "@/components/store/Footer";
import { CartProvider } from "@/components/store/cart/CartProvider";
import { getActiveCategories } from "@/services/category/category-service";


export default async function StoreLayout({ children }) {
  const records = await getActiveCategories();
  const categories = records.map((category) => ({
    _id: category._id.toString(),
    name: category.name,
    slug: category.slug,
    parent: category.parent ? category.parent.toString() : null,
  }));

  return (
    <CartProvider>
      <Header categories={categories} />
      <main>{children}</main>
      <Footer />
    </CartProvider>
  );
}
