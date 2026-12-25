import "server-only";

import connectDB from "@/lib/db";
import Product from "@/models/Product";
import InventoryTransaction from "@/models/InventoryTransaction";
import { requireAdmin } from "@/lib/auth/require-admin";

export async function getAdminInventoryData() {
  await requireAdmin();
  await connectDB();

  const [products, transactions] = await Promise.all([
    Product.find({ deletedAt: null })
      .select("name sku stock reservedStock lowStockThreshold status")
      .sort({ name: 1 })
      .lean(),
    InventoryTransaction.find({})
      .populate("product", "name sku")
      .populate("actor", "name email")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean(),
  ]);

  const inventory = products.map((product) => {
    const onHand = Number(
      typeof product.stock === "object" && product.stock !== null
        ? product.stock.quantity || 0
        : product.stock || 0,
    );
    const reserved = Number(product.reservedStock || 0);
    return {
      _id: String(product._id),
      name: product.name,
      sku: product.sku || "",
      stock: onHand,
      reservedStock: reserved,
      availableStock: Math.max(0, onHand - reserved),
      lowStockThreshold: Number(product.lowStockThreshold || 5),
      status: product.status,
    };
  });

  const movements = transactions.map((item) => ({
    _id: String(item._id),
    productName: item.product?.name || "Deleted product",
    sku: item.product?.sku || "",
    type: item.type,
    quantity: item.quantity,
    stockBefore: item.stockBefore,
    stockAfter: item.stockAfter,
    reservedBefore: item.reservedBefore,
    reservedAfter: item.reservedAfter,
    orderNumber: item.orderNumber || "",
    note: item.note || "",
    actorName: item.actor?.name || item.actor?.email || "System",
    createdAt: item.createdAt?.toISOString?.() || null,
  }));

  return {
    products: inventory,
    transactions: movements,
    stats: {
      products: inventory.length,
      lowStock: inventory.filter(
        (item) =>
          item.availableStock > 0 &&
          item.availableStock <= item.lowStockThreshold,
      ).length,
      outOfStock: inventory.filter((item) => item.availableStock === 0).length,
      reservedUnits: inventory.reduce(
        (total, item) => total + item.reservedStock,
        0,
      ),
    },
  };
}
