import { useEffect, useState } from "react";
import PageHead from "../PageHead";
import StatsStrip from "../StatsStrip";
import BarList from "../BarList";
import Notice from "../Notice";
import { api } from "../../lib/api";
import { peso, statusOf } from "../../lib/inventory";

export default function Reports() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/reports/summary").then(setSummary).catch((e) => setError(e.message));
  }, []);

  async function exportCsv() {
    try {
      const items = await api.get("/items");
      const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const rows = [["Name", "SKU", "Category", "Quantity", "Reorder level", "Price", "Stock value", "Status", "Supplier"]]
        .concat(items.map((i) => [i.name, i.sku, i.category, i.quantity, i.reorderLevel, i.price, (i.quantity * i.price).toFixed(2), statusOf(i).text, i.supplier?.name || ""]));
      const blob = new Blob([rows.map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `inventory-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) { setError(e.message); }
  }

  const t = summary?.totals;
  const m = summary?.movements;
  const stats = t ? [
    { label: "Inventory value", value: peso(t.inventoryValue), note: "at selling price" },
    { label: "Units on hand", value: String(t.units), note: `${t.items} items` },
    { label: "Running low", value: String(t.low), note: "at or under reorder level", tone: "warn" },
    { label: "Out of stock", value: String(t.out), note: "needs a purchase order", tone: "bad" },
  ] : [];

  return (
    <>
      <PageHead title="Reports" subtitle="Where your stock and money are sitting.">
        <button className="btn btn-primary" type="button" onClick={exportCsv}>Export inventory (CSV)</button>
      </PageHead>
      <Notice error={error} />
      <StatsStrip stats={stats} />

      <div className="grid-2">
        <section className="panel">
          <div className="panel-head"><h2>Value by category</h2></div>
          <div className="panel-body">
            <BarList rows={(summary?.byCategory || []).map((c) => ({ label: `${c.category} · ${c.items} items`, value: c.value, display: peso(c.value) }))} />
          </div>
        </section>
        <section className="panel">
          <div className="panel-head"><h2>Last 30 days</h2></div>
          <div className="panel-body">
            <BarList rows={m ? [
              { label: `Stock in · ${m.in.count} entries`, value: m.in.units, display: `${m.in.units} units`, tone: "ok" },
              { label: `Stock out · ${m.out.count} entries`, value: m.out.units, display: `${m.out.units} units`, tone: "bad" },
              { label: `Adjustments · ${m.adjust.count} entries`, value: m.adjust.count, display: `${m.adjust.count}`, tone: "warn" },
            ] : []} />
          </div>
        </section>
      </div>

      <section className="panel table-panel" style={{ marginTop: 24 }}>
        <div className="panel-head"><h2>Reorder list</h2></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Item</th><th>Category</th><th className="num">On hand</th><th className="num">Reorder level</th><th>Status</th></tr></thead>
            <tbody>
              {(summary?.attention || []).map((i) => {
                const s = statusOf(i);
                return (
                  <tr key={i._id}>
                    <td><span className="item-name">{i.name}</span><span className="item-sku">{i.sku}</span></td>
                    <td>{i.category}</td>
                    <td className="num">{i.quantity}</td>
                    <td className="num">{i.reorderLevel}</td>
                    <td><span className={`badge ${s.key}`}>{s.text}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {summary && !summary.attention.length && <p className="empty">Nothing needs reordering.</p>}
        </div>
      </section>
    </>
  );
}
