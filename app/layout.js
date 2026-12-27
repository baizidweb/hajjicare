import { Open_Sans, Noto_Sans_Arabic, Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
  display: "swap",
  preload: true,
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-bengali",
  display: "swap",
  preload: true,
});

const notoSansArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-arabic",
  display: "swap",
  preload: true,
});

export const metadata = {
  title: "HajjiCare",
  description: "Your trusted store for Hajj and Umrah essentials.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${openSans.variable} ${notoSansBengali.variable} ${notoSansArabic.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
