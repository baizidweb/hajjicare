import "server-only";

import { getCurrentUser } from "@/lib/auth/get-current-user";

export async function requireAdmin() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("Your session is invalid or has expired. Please sign in again.");
  }

  if (user.role !== "admin") {
    throw new Error("You do not have permission to perform this action.");
  }

  return user;
}
