import Header from "@/components/store/Header";
import Footer from "@/components/store/Footer";
import { getActiveCategories } from "@/services/catalog/category-service";

export default async function StoreLayout({ children }) {
  const records = await getActiveCategories();
  const categories = records.map((category) => ({
    _id: category._id.toString(),
    name: category.name,
    slug: category.slug,
    parent: category.parent ? category.parent.toString() : null,
  }));

  return (
    <>
      <Header categories={categories} />
      <main>{children}</main>
      <Footer />
    </>
  );
}
