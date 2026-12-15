import "server-only";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import mongoose from "mongoose";
export async function getCustomerOrders(userId) { await connectDB(); return Order.find({ user: userId }).sort({ createdAt: -1 }).lean(); }
export async function getCustomerOrder(userId, orderId) { await connectDB(); if (!mongoose.isValidObjectId(orderId)) return null; return Order.findOne({ _id: orderId, user: userId }).lean(); }
