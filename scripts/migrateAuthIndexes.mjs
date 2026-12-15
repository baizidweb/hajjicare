import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config({ path: ".env.local" });

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is required.");

await mongoose.connect(uri, { autoIndex: false });

try {
  const users = mongoose.connection.collection("users");
  const indexes = await users.indexes();
  const emailIndex = indexes.find((index) => index.name === "email_1");

  // Existing email/password users remain unique; phone-only users can omit email.
  if (emailIndex && !emailIndex.sparse) {
    await users.dropIndex("email_1");
  }

  await users.createIndex({ email: 1 }, { unique: true, sparse: true, name: "email_1" });
  await users.createIndex({ phone: 1 }, { unique: true, sparse: true, name: "phone_1" });
  await users.createIndex({ firebaseUid: 1 }, { unique: true, sparse: true, name: "firebaseUid_1" });

  console.log("Authentication indexes are ready.");
} finally {
  await mongoose.disconnect();
}
