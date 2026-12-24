"use server";

import { getFeaturedProducts } from "@/services/product/product-service";

export async function getFeaturedProductsAction(limit = 8) {
  return getFeaturedProducts(limit);
}
