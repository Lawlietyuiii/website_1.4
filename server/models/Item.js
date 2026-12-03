import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Item name is required"], trim: true },
    sku: { type: String, required: [true, "SKU is required"], trim: true, unique: true, uppercase: true },
    category: { type: String, required: [true, "Category is required"], trim: true },
    quantity: { type: Number, required: true, min: [0, "Quantity cannot be negative"], default: 0 },
    reorderLevel: { type: Number, required: true, min: [0, "Reorder level cannot be negative"], default: 0 },
    price: { type: Number, required: true, min: [0, "Price cannot be negative"], default: 0 },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Item", itemSchema);
