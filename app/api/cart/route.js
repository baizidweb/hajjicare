import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserCart } from "@/services/cartService";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ message: "Authentication required." }, { status: 401 });
    }

    const cart = await getUserCart(user._id);
    const items = (cart?.items || [])
      .filter((item) => item.product && item.product.status === "active")
      .map(({ product, quantity }) => ({
        productId: product._id.toString(),
        name: product.name,
        slug: product.slug,
        price: product.price,
        quantity,
        stockQuantity: product.stock?.quantity ?? 0,
        image: product.images?.find((image) => image.isPrimary)?.url || product.images?.[0]?.url || "",
      }));

    return NextResponse.json({
      items,
      itemCount: items.reduce((total, item) => total + item.quantity, 0),
      subtotal: items.reduce((total, item) => total + item.price * item.quantity, 0),
    }, {
      headers: { "Cache-Control": "private, no-store, max-age=0" },
    });
  } catch {
    return NextResponse.json({ message: "Unable to load cart." }, { status: 500 });
  }
}
