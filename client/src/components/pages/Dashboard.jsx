import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHead from "../PageHead";
import StatsStrip from "../StatsStrip";
import BarList from "../BarList";
import Notice from "../Notice";
import { api } from "../../lib/api";
import { fmtDate, peso } from "../../lib/inventory";
import { useSettings } from "../../context/SettingsContext";

export default function Dashboard() {
  const { settings } = useSettings();
  const [summary, setSummary] = useState(null);
  const [movements, setMovements] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/reports/summary"), api.get("/movements?limit=5")])
      .then(([s, m]) => { setSummary(s); setMovements(m); })
      .catch((e) => setError(e.message));
  }, []);

  const t = summary?.totals;
  const stats = t ? [
    { label: "Items tracked", value: String(t.items), note: `across ${t.categories} categories` },
    { label: "Inventory value", value: peso(t.inventoryValue), note: "at selling price" },
    { label: "Running low", value: String(t.low), note: "at or under reorder level", tone: "warn" },
    { label: "Out of stock", value: String(t.out), note: "needs a purchase order", tone: "bad" },
  ] : [];

  return (
    <>
      <PageHead title="Dashboard" subtitle={settings.storeName ? `${settings.storeName} at a glance.` : "Your store at a glance."} />
      <Notice error={error} />
      <StatsStrip stats={stats} />

      <div className="grid-2">
        <section className="panel">
          <div className="panel-head"><h2>Needs restocking</h2><Link to="/inventory" className="link-btn">View inventory</Link></div>
          <div className="panel-body">
            <BarList
              empty="Everything is above its reorder level."
              rows={(summary?.attention || []).map((i) => ({
                label: `${i.name} (${i.quantity}/${i.reorderLevel})`,
                value: i.quantity || 0.0001,
                display: i.quantity === 0 ? "Out" : `${i.quantity} left`,
                tone: i.quantity === 0 ? "bad" : "warn",
              }))}
            />
          </div>
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Stock value by category</h2></div>
          <div className="panel-body">
            <BarList rows={(summary?.byCategory || []).map((c) => ({ label: c.category, value: c.value, display: peso(c.value) }))} />
          </div>
        </section>
      </div>

      <section className="panel table-panel" style={{ marginTop: 24 }}>
        <div className="panel-head"><h2>Recent movements</h2><Link to="/movements" className="link-btn">See all</Link></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Item</th><th>Type</th><th className="num">Qty</th></tr></thead>
            <tbody>
              {movements.map((m) => (
                <tr key={m._id}>
                  <td className="nowrap">{fmtDate(m.createdAt)}</td>
                  <td>{m.itemName}</td>
                  <td><span className={`badge ${m.type === "in" ? "ok" : m.type === "out" ? "bad" : "warn"}`}>{m.type === "in" ? "Stock in" : m.type === "out" ? "Stock out" : "Adjustment"}</span></td>
                  <td className="num">{m.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!movements.length && <p className="empty">No movements yet.</p>}
        </div>
      </section>
    </>
  );
}
