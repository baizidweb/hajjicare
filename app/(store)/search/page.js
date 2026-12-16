import { redirect } from "next/navigation";

export default async function SearchPage({ searchParams }) {
  const params = await searchParams;
  const query = String(params?.q || "").trim();
  redirect(query ? `/shop?q=${encodeURIComponent(query)}` : "/shop");
}
