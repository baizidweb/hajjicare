import connectDB from "@/lib/db";
import User from "@/models/User";

export async function findUserByEmail(email, { includePassword = false } = {}) {
  await connectDB();
  const normalizedEmail = String(email ?? "").trim().toLowerCase();
  if (!normalizedEmail) return null;

  const query = User.findOne({ email: normalizedEmail });
  if (includePassword) query.select("+password");
  return query;
}

export async function findUserById(userId) {
  await connectDB();
  return User.findById(userId).select("-password -googleId").lean();
}
