import Supplier from "../models/Supplier.js";
import Item from "../models/Item.js";
import { httpError, wrap } from "../middleware/errorHandler.js";

const FIELDS = ["name", "contactPerson", "phone", "email", "address"];
const pick = (body) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

export const listSuppliers = wrap(async (req, res) => {
  const [suppliers, counts] = await Promise.all([
    Supplier.find().sort({ name: 1 }).lean(),
    Item.aggregate([{ $match: { supplier: { $ne: null } } }, { $group: { _id: "$supplier", n: { $sum: 1 } } }]),
  ]);
  const byId = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  res.json(suppliers.map((s) => ({ ...s, itemCount: byId[String(s._id)] || 0 })));
});

export const createSupplier = wrap(async (req, res) => {
  res.status(201).json(await Supplier.create(pick(req.body)));
});

export const updateSupplier = wrap(async (req, res) => {
  const s = await Supplier.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!s) throw httpError(404, "Supplier not found");
  res.json(s);
});

export const deleteSupplier = wrap(async (req, res) => {
  const s = await Supplier.findByIdAndDelete(req.params.id);
  if (!s) throw httpError(404, "Supplier not found");
  await Item.updateMany({ supplier: s._id }, { $set: { supplier: null } });
  res.json({ message: "Supplier deleted", id: s._id });
});
