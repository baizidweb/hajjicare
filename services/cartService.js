import "server-only";
import { connectDB } from "@/lib/mongodb";
import Cart from "@/models/Cart";
export async function getUserCart(userId) { await connectDB(); return Cart.findOne({ user: userId }).populate({ path: "items.product", select: "name slug sku images price stock status" }).lean(); }
