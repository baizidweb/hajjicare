import Footer from "@/components/store/Footer";
import Header from "@/components/store/Header";

export default function StoreLayout({ children }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
