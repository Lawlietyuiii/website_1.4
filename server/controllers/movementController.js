import Item from "../models/Item.js";
import StockMovement from "../models/StockMovement.js";
import { httpError, wrap } from "../middleware/errorHandler.js";

// READ: newest first. ?type=in|out|adjust  ?limit=N
export const listMovements = wrap(async (req, res) => {
  const filter = {};
  if (["in", "out", "adjust"].includes(req.query.type)) filter.type = req.query.type;
  const limit = Math.min(Number(req.query.limit) || 200, 500);
  res.json(await StockMovement.find(filter).sort({ createdAt: -1 }).limit(limit));
});

// CREATE: records the movement AND updates the item's quantity.
//  in     -> adds quantity
//  out    -> subtracts quantity (rejected if not enough stock)
//  adjust -> sets the on-hand count to quantity (stock count correction)
export const createMovement = wrap(async (req, res) => {
  const { item: itemId, type, note } = req.body;
  const quantity = Number(req.body.quantity);

  if (!["in", "out", "adjust"].includes(type)) throw httpError(400, "Type must be in, out or adjust");
  if (!Number.isFinite(quantity) || quantity < 0 || (type !== "adjust" && quantity === 0)) {
    throw httpError(400, "Enter a valid quantity");
  }

  const current = await Item.findById(itemId);
  if (!current) throw httpError(404, "Item not found");

  let updated;
  if (type === "in") {
    updated = await Item.findByIdAndUpdate(itemId, { $inc: { quantity } }, { new: true });
  } else if (type === "out") {
    // filter on quantity makes this safe against going negative
    updated = await Item.findOneAndUpdate({ _id: itemId, quantity: { $gte: quantity } }, { $inc: { quantity: -quantity } }, { new: true });
    if (!updated) throw httpError(400, `Not enough stock. Only ${current.quantity} on hand.`);
  } else {
    updated = await Item.findByIdAndUpdate(itemId, { $set: { quantity } }, { new: true });
  }

  const movement = await StockMovement.create({
    item: updated._id,
    itemName: updated.name,
    sku: updated.sku,
    type,
    quantity,
    quantityBefore: type === "in" ? updated.quantity - quantity : type === "out" ? updated.quantity + quantity : current.quantity,
    quantityAfter: updated.quantity,
    note,
  });

  res.status(201).json({ movement, item: updated });
});
