import "server-only";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { getSession } from "@/lib/session";
import User from "@/models/User";

export async function getCurrentUser() {
  const session = await getSession();

  if (!session?.userId) return null;

  await connectDB();

  // Read the current database role/status instead of trusting old JWT role claims.
  const user = await User.findOne({
    _id: session.userId,
    status: "active",
  })
    .select("name email role status")
    .lean();

  return user;
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");

  return user;
}

export async function requireRole(allowedRoles = []) {
  const user = await requireUser();

  if (!allowedRoles.includes(user.role)) {
    redirect("/unauthorized");
  }

  return user;
}
