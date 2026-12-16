/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      { source: "/track-order", destination: "/track/order", permanent: true },
      { source: "/about", destination: "/page/about", permanent: true },
      { source: "/contact", destination: "/page/contact", permanent: true },
      { source: "/faq", destination: "/page/faq", permanent: true },
      { source: "/returns", destination: "/page/returns", permanent: true },
      { source: "/shipping", destination: "/page/shipping", permanent: true },
      { source: "/pages/:slug", destination: "/page/:slug", permanent: true },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
};

export default nextConfig;
