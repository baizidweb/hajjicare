import { redirect } from "next/navigation";

export default async function LegacyCollectionPage({ params }) {
  const { slug } = await params;
  redirect(`/collections/${slug}`);
}
