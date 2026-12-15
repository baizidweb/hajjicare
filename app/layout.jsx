import "./globals.css";
import StorefrontThemeProvider from "@/components/providers/StorefrontThemeProvider";
export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: {
    default: "HajjiCare | Hajj & Umrah Essentials",
    template: "%s | HajjiCare",
  },
  description:
    "Thoughtfully selected Hajj and Umrah essentials for your pilgrimage journey.",
  applicationName: "HajjiCare",
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <StorefrontThemeProvider>{children}</StorefrontThemeProvider>
      </body>
    </html>
  );
}
