import Setting from "../models/Setting.js";
import { wrap } from "../middleware/errorHandler.js";

const getOrCreate = () => Setting.findOneAndUpdate({ key: "main" }, { $setOnInsert: { key: "main" } }, { new: true, upsert: true });

export const getSettings = wrap(async (req, res) => res.json(await getOrCreate()));

export const updateSettings = wrap(async (req, res) => {
  const allowed = ["storeName", "managerName", "managerRole", "defaultReorderLevel", "categories"];
  const update = Object.fromEntries(allowed.filter((f) => req.body[f] !== undefined).map((f) => [f, req.body[f]]));
  if (update.categories) {
    update.categories = [...new Set(update.categories.map((c) => String(c).trim()).filter(Boolean))];
  }
  await getOrCreate();
  const s = await Setting.findOneAndUpdate({ key: "main" }, update, { new: true, runValidators: true });
  res.json(s);
});
