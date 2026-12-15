import "server-only";import {connectDB} from "@/lib/mongodb";import Wishlist from "@/models/Wishlist";
export async function getWishlist(userId){await connectDB();return Wishlist.findOne({user:userId}).populate({path:"products",match:{status:"active"},select:"name slug images price compareAtPrice currency category"}).lean();}
