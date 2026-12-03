import Item from "../models/Item.js";
import { httpError, wrap } from "../middleware/errorHandler.js";

const FIELDS = ["name", "sku", "category", "quantity", "reorderLevel", "price", "supplier"];
const pick = (body) => {
  const out = {};
  FIELDS.forEach((f) => { if (body[f] !== undefined) out[f] = body[f]; });
  if (out.supplier === "") out.supplier = null;
  return out;
};

// READ (all) with optional ?search= & ?category=
export const listItems = wrap(async (req, res) => {
  const { search, category } = req.query;
  const filter = {};
  if (category && category !== "all") filter.category = category;
  if (search) {
    const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: rx }, { sku: rx }];
  }
  const items = await Item.find(filter).populate("supplier", "name").sort({ createdAt: 1 });
  res.json(items);
});

// READ (one)
export const getItem = wrap(async (req, res) => {
  const item = await Item.findById(req.params.id).populate("supplier", "name");
  if (!item) throw httpError(404, "Item not found");
  res.json(item);
});

// CREATE
export const createItem = wrap(async (req, res) => {
  const item = await Item.create(pick(req.body));
  res.status(201).json(await item.populate("supplier", "name"));
});

// UPDATE
export const updateItem = wrap(async (req, res) => {
  const item = await Item.findByIdAndUpdate(req.params.id, pick(req.body), {
    new: true,
    runValidators: true,
  }).populate("supplier", "name");
  if (!item) throw httpError(404, "Item not found");
  res.json(item);
});

// DELETE
export const deleteItem = wrap(async (req, res) => {
  const item = await Item.findByIdAndDelete(req.params.id);
  if (!item) throw httpError(404, "Item not found");
  res.json({ message: "Item deleted", id: item._id });
});
