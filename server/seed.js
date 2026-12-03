// Run with: npm run seed   (wipes and refills the database with sample data)
import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import Item from "./models/Item.js";
import Supplier from "./models/Supplier.js";
import StockMovement from "./models/StockMovement.js";
import Setting from "./models/Setting.js";

await connectDB();
await Promise.all([Item.deleteMany(), Supplier.deleteMany(), StockMovement.deleteMany(), Setting.deleteMany()]);

await Setting.create({ key: "main" });

const [metro, harvest, clean] = await Supplier.create([
  { name: "Metro Wholesale Trading", contactPerson: "Ana Reyes", phone: "0917 555 0101", email: "orders@metrowholesale.example", address: "Divisoria, Manila" },
  { name: "Harvest Foods Inc.", contactPerson: "Jun Santos", phone: "0928 555 0142", email: "sales@harvestfoods.example", address: "Quezon City" },
  { name: "CleanCo Distributors", contactPerson: "Liza Cruz", phone: "0935 555 0188", email: "hello@cleanco.example", address: "Caloocan City" },
]);

const items = await Item.create([
  { name: "Canned sardines 155g", sku: "SKU-1001", category: "Groceries", quantity: 48, reorderLevel: 20, price: 24.5, supplier: harvest._id },
  { name: "Instant noodles", sku: "SKU-1002", category: "Groceries", quantity: 12, reorderLevel: 30, price: 16, supplier: harvest._id },
  { name: "Cooking vinegar 1L", sku: "SKU-1003", category: "Condiments", quantity: 0, reorderLevel: 15, price: 38, supplier: metro._id },
  { name: "Bottled water 500ml", sku: "SKU-1004", category: "Beverages", quantity: 64, reorderLevel: 24, price: 15, supplier: metro._id },
  { name: "Bath soap 85g", sku: "SKU-1005", category: "Personal care", quantity: 9, reorderLevel: 12, price: 32, supplier: clean._id },
  { name: "Laundry powder 66g", sku: "SKU-1006", category: "Household", quantity: 120, reorderLevel: 40, price: 14.5, supplier: clean._id },
]);

const day = 24 * 60 * 60 * 1000;
const mv = (i, type, quantity, before, after, note, daysAgo) => ({
  item: i._id, itemName: i.name, sku: i.sku, type, quantity, quantityBefore: before, quantityAfter: after, note,
  createdAt: new Date(Date.now() - daysAgo * day), updatedAt: new Date(Date.now() - daysAgo * day),
});
await StockMovement.insertMany([
  mv(items[0], "in", 24, 24, 48, "Delivery from Harvest Foods", 6),
  mv(items[1], "out", 18, 30, 12, "Weekend sales", 4),
  mv(items[2], "out", 10, 10, 0, "Sold out", 3),
  mv(items[3], "in", 48, 16, 64, "Restock", 2),
  mv(items[4], "adjust", 9, 11, 9, "Stock count correction", 1),
]);

console.log("Seeded sample data.");
await mongoose.disconnect();
