"use client";

import { useEffect } from "react";
import { useCart } from "@/components/store/cart/CartProvider";

export default function OrderSuccessCleanup() {
  const { clearCart } = useCart();

  useEffect(() => {
    clearCart();
    try {
      window.sessionStorage.removeItem("hajjicare_checkout_token");
      window.sessionStorage.removeItem("hajjicare_checkout_fingerprint");
    } catch {
      // Session storage may be unavailable in private browsing contexts.
    }
  }, [clearCart]);

  return null;
}
