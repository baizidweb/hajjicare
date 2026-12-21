import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable.");
}

const cached = globalThis.mongooseConnection ?? {
  connection: null,
  promise: null,
};

globalThis.mongooseConnection = cached;

export default async function connectDB() {
  if (cached.connection?.readyState === 1) {
    return cached.connection;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
    });
  }

  try {
    cached.connection = await cached.promise;
  } catch (error) {
    cached.promise = null;
    cached.connection = null;
    throw error;
  }

  return cached.connection;
}
