import "server-only";
import { connectDB } from "@/lib/mongodb";
import NavigationItem from "@/models/NavigationItem";

export async function getHeaderNavigationItems() {
  await connectDB();

  return NavigationItem.find({ isActive: true })
    .sort({ sortOrder: 1, _id: 1 })
    .select("label href sortOrder openInNewTab")
    .lean();
}
