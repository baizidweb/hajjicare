import "server-only"; import { connectDB } from "@/lib/mongodb"; import Review from "@/models/Review";
export async function getApprovedProductReviews(productId){await connectDB();return Review.find({product:productId,status:"approved"}).sort({createdAt:-1}).limit(50).populate("user","name").lean();}
