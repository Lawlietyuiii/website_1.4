import Item from "../models/Item.js";
import StockMovement from "../models/StockMovement.js";
import { wrap } from "../middleware/errorHandler.js";

// Summary used by both the Dashboard and the Reports page.
export const summary = wrap(async (req, res) => {
  const items = await Item.find().lean();
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const isOut = (i) => i.quantity === 0;
  const isLow = (i) => i.quantity > 0 && i.quantity <= i.reorderLevel;

  const cats = {};
  items.forEach((i) => {
    const c = (cats[i.category] ||= { category: i.category, items: 0, units: 0, value: 0 });
    c.items += 1;
    c.units += i.quantity;
    c.value += i.quantity * i.price;
  });

  const movementAgg = await StockMovement.aggregate([
    { $match: { createdAt: { $gte: since } } },
    { $group: { _id: "$type", count: { $sum: 1 }, units: { $sum: "$quantity" } } },
  ]);
  const movements = { in: { count: 0, units: 0 }, out: { count: 0, units: 0 }, adjust: { count: 0, units: 0 } };
  movementAgg.forEach((m) => { movements[m._id] = { count: m.count, units: m.units }; });

  const attention = items
    .filter((i) => isOut(i) || isLow(i))
    .sort((a, b) => a.quantity - b.quantity)
    .map((i) => ({ _id: i._id, name: i.name, sku: i.sku, category: i.category, quantity: i.quantity, reorderLevel: i.reorderLevel }));

  res.json({
    totals: {
      items: items.length,
      units: items.reduce((n, i) => n + i.quantity, 0),
      categories: Object.keys(cats).length,
      inventoryValue: items.reduce((n, i) => n + i.quantity * i.price, 0),
      low: items.filter(isLow).length,
      out: items.filter(isOut).length,
    },
    byCategory: Object.values(cats).sort((a, b) => b.value - a.value),
    attention,
    movements,
  });
});
