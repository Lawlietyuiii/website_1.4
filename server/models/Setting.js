import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    storeName: { type: String, trim: true, default: "My Sari-sari Store" },
    managerName: { type: String, trim: true, default: "Dave Manuel" },
    managerRole: { type: String, trim: true, default: "Store manager" },
    defaultReorderLevel: { type: Number, min: 0, default: 20 },
    categories: {
      type: [String],
      default: ["Groceries", "Condiments", "Beverages", "Personal care", "Household"],
    },
  },
  { timestamps: true }
);

export default mongoose.model("Setting", settingSchema);
