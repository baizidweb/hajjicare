import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is required to migrate inventory.");
}

async function migrateInventory() {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });

  const database = mongoose.connection.db;
  const products = database.collection("products");
  const orders = database.collection("orders");
  const movements = database.collection("inventorytransactions");

  const reservedResult = await products.updateMany(
    { reservedStock: { $exists: false } },
    { $set: { reservedStock: 0 } },
  );

  const existingMovementCount = await movements.countDocuments({});
  const productsWithMovements = new Set((await movements.distinct("product")).map(String));
  let openingBalancesCreated = 0;

  {
    const cursor = products.find({ deletedAt: null }).project({
      _id: 1,
      name: 1,
      stock: 1,
      reservedStock: 1,
    });

    for await (const product of cursor) {
      if (productsWithMovements.has(String(product._id))) continue;

      const onHand = Number(
        typeof product.stock === "object" && product.stock !== null
          ? product.stock.quantity || 0
          : product.stock || 0,
      );
      const reserved = Number(product.reservedStock || 0);

      if (!Number.isFinite(onHand) || !Number.isInteger(onHand) || onHand < 0) {
        throw new Error("Product " + product._id + " has an invalid on-hand stock value. Correct it before migration.");
      }
      if (!Number.isFinite(reserved) || !Number.isInteger(reserved) || reserved < 0 || reserved > onHand) {
        throw new Error("Product " + product._id + " has an invalid reserved stock value. Correct it before migration.");
      }
      if (onHand === 0) continue;

      await movements.insertOne({
        product: product._id,
        type: "restock",
        quantity: onHand,
        stockBefore: 0,
        stockAfter: onHand,
        reservedBefore: 0,
        reservedAfter: reserved,
        referenceType: "manual",
        referenceId: null,
        orderNumber: "",
        note: "Opening balance migration. Historical stock movements are not available.",
        actor: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      openingBalancesCreated += 1;
      productsWithMovements.add(String(product._id));
    }
  }

  await orders.createIndex(
    { checkoutToken: 1 },
    { unique: true, partialFilterExpression: { checkoutToken: { $type: "string" } } },
  );
  await movements.createIndex({ product: 1, createdAt: -1 });
  await movements.createIndex({ type: 1, createdAt: -1 });
  await movements.createIndex({ referenceId: 1 });

  console.log("Inventory migration completed.");
  console.log("Products initialized with reservedStock:", reservedResult.modifiedCount);
  console.log("Opening balances recorded:", openingBalancesCreated);
  console.log("Existing movement records detected:", existingMovementCount);
}

try {
  await migrateInventory();
} catch (error) {
  console.error("Inventory migration failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
