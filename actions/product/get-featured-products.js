"use server";

import { getFeaturedProducts } from "@/services/product/queries";

export async function getFeaturedProductsAction(limit = 8) {
  return getFeaturedProducts(limit);
}
