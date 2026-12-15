import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import { getProducts } from "@/services/productService";
import ProductCard from "@/components/storefront/ProductCard";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import Link from "next/link";
export default async function CollectionPage({ params, searchParams }) {
  const { slug } = await params;
  const q = await searchParams;
  await connectDB();
  const category = await Category.findOne({ slug, isActive: true }).lean();
  if (!category) notFound();
  const { items, total, pages, page } = await getProducts({
    category: String(category._id),
    page: Number(q?.page || 1),
  });
  return (
    <StorefrontShell>
      <main className="store-container min-h-screen py-10">
        <Link href="/products" className="text-sm text-neutral-500">
          ← All products
        </Link>
        <h1 className="mt-4 text-3xl font-semibold">{category.name}</h1>
        <p className="mt-2 text-sm text-neutral-500">{total} products</p>
        {items.length ? (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p._id.toString()} product={p} />
            ))}
          </div>
        ) : (
          <p className="mt-8 rounded-lg border border-dashed p-12 text-center text-sm text-neutral-500">
            No products in this collection yet.
          </p>
        )}
        <div className="mt-8 flex justify-between text-md">
          {page > 1 && <Link href={`?page=${page - 1}`}>Previous</Link>}
          {page < pages && <Link href={`?page=${page + 1}`}>Next</Link>}
        </div>
      </main>
    </StorefrontShell>
  );
}
