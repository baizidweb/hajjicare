import "./globals.css";

export const metadata = {
  title: "HajjiCare",
  description: "Your trusted store for Hajj and Umrah essentials.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
