import Footer from "@/components/store/Footer";
import "./globals.css";
import Header from "@/components/store/Header";

export const metadata = {
  title: "HajjiCare",
  description: "Your trusted store for Hajj and Umrah essentials.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
