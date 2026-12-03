export function statusOf(i) {
  if (i.quantity === 0) return { key: "bad", text: "Out of stock" };
  if (i.quantity <= i.reorderLevel) return { key: "warn", text: "Low" };
  return { key: "ok", text: "In stock" };
}

export const peso = (n) =>
  "₱" + Number(n || 0).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmtDate = (d) =>
  new Date(d).toLocaleString("en-PH", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export function computeStats(items) {
  const cats = new Set(items.map((i) => i.category));
  const low = items.filter((i) => i.quantity > 0 && i.quantity <= i.reorderLevel).length;
  const out = items.filter((i) => i.quantity === 0).length;
  return [
    { label: "Items in stock", value: String(items.length - out), note: `across ${cats.size} categories` },
    { label: "Units on hand", value: String(items.reduce((n, i) => n + i.quantity, 0)), note: "all locations" },
    { label: "Running low", value: String(low), note: "at or under reorder level", tone: "warn" },
    { label: "Out of stock", value: String(out), note: "needs a purchase order", tone: "bad" },
  ];
}
