import { redirect } from "next/navigation";

export default async function LegacyProductDetailsPage({ params }) {
  const { slug } = await params;
  redirect(`/product/${slug}`);
}
