import { NextResponse } from "next/server";
import { getProductSearchSuggestions } from "@/services/product/product-service";

export async function GET(request) {
  try {
    const query = request.nextUrl.searchParams.get("q") || "";
    const items = await getProductSearchSuggestions(query);

    return NextResponse.json(
      { items },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("Product search failed:", error);
    return NextResponse.json(
      { message: "Unable to search products right now." },
      { status: 500 },
    );
  }
}
