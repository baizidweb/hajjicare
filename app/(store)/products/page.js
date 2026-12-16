import { redirect } from "next/navigation";

export default async function LegacyProductsPage({ searchParams }) {
  const params = await searchParams;
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") query.set(key, String(value));
  });
  redirect(query.size ? `/shop?${query.toString()}` : "/shop");
}
