import mongoose from "mongoose";

const movementSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: "Item", default: null },
    itemName: { type: String, required: true },
    sku: { type: String, required: true },
    type: { type: String, enum: ["in", "out", "adjust"], required: true },
    quantity: { type: Number, required: true, min: 0 },
    quantityBefore: { type: Number, required: true },
    quantityAfter: { type: Number, required: true },
    note: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("StockMovement", movementSchema);
