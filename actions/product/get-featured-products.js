"use server";

import { getFeaturedProducts } from "@/services/catalog/product-service";

export async function getFeaturedProductsAction(limit = 8) {
  return getFeaturedProducts(limit);
}
