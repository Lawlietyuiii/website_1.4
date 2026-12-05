import { useCallback, useEffect, useState } from "react";
import PageHead from "../PageHead";
import Notice from "../Notice";
import { api } from "../../lib/api";
import { fmtDate } from "../../lib/inventory";

const TYPES = {
  in: { label: "Stock in", badge: "ok", sign: "+" },
  out: { label: "Stock out", badge: "bad", sign: "−" },
  adjust: { label: "Adjustment", badge: "warn", sign: "=" },
};

export default function StockMovements() {
  const [items, setItems] = useState([]);
  const [movements, setMovements] = useState([]);
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState({ item: "", type: "in", quantity: "", note: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    try {
      const [i, m] = await Promise.all([api.get("/items"), api.get(`/movements${filter !== "all" ? `?type=${filter}` : ""}`)]);
      setItems(i); setMovements(m);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [filter]);
  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const selected = items.find((i) => i._id === form.item);

  async function submit(e) {
    e.preventDefault();
    setSaving(true); setError(""); setSuccess("");
    try {
      await api.post("/movements", { ...form, quantity: Number(form.quantity) });
      setSuccess("Movement recorded.");
      setTimeout(() => setSuccess(""), 3000);
      setForm((p) => ({ ...p, quantity: "", note: "" }));
      await load();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  return (
    <>
      <PageHead title="Stock movements" subtitle="Record deliveries, sales and stock count corrections." />
      <Notice error={error} success={success} />
      <div className="workspace">
        <section className="panel table-panel">
          <div className="panel-head">
            <h2>History</h2>
            <select className="select-sm" aria-label="Filter by type" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All types</option>
              <option value="in">Stock in</option>
              <option value="out">Stock out</option>
              <option value="adjust">Adjustments</option>
            </select>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Date</th><th>Item</th><th>Type</th><th className="num">Qty</th><th className="num">Before → After</th><th>Note</th></tr>
              </thead>
              <tbody>
                {movements.map((m) => (
                  <tr key={m._id}>
                    <td className="nowrap">{fmtDate(m.createdAt)}</td>
                    <td><span className="item-name">{m.itemName}</span><span className="item-sku">{m.sku}</span></td>
                    <td><span className={`badge ${TYPES[m.type].badge}`}>{TYPES[m.type].label}</span></td>
                    <td className="num">{TYPES[m.type].sign}{m.quantity}</td>
                    <td className="num">{m.quantityBefore} → {m.quantityAfter}</td>
                    <td>{m.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!movements.length && <p className="empty">{loading ? "Loading…" : "No movements recorded yet."}</p>}
          </div>
        </section>

        <section className="panel form-panel">
          <div className="panel-head"><h2>Record movement</h2></div>
          <form className="item-form" onSubmit={submit}>
            <label htmlFor="m-item">Item</label>
            <select id="m-item" required value={form.item} onChange={set("item")}>
              <option value="" disabled>Choose an item</option>
              {items.map((i) => <option key={i._id} value={i._id}>{i.name} ({i.sku})</option>)}
            </select>
            {selected && <span className="item-sku">On hand: {selected.quantity}</span>}

            <label htmlFor="m-type">Type</label>
            <select id="m-type" value={form.type} onChange={set("type")}>
              <option value="in">Stock in (add)</option>
              <option value="out">Stock out (remove)</option>
              <option value="adjust">Adjustment (set exact count)</option>
            </select>

            <label htmlFor="m-qty">{form.type === "adjust" ? "New count" : "Quantity"}</label>
            <input id="m-qty" type="number" min={form.type === "adjust" ? 0 : 1} step="1" required value={form.quantity} onChange={set("quantity")} />

            <label htmlFor="m-note">Note (optional)</label>
            <input id="m-note" value={form.note} onChange={set("note")} placeholder="e.g. Delivery from supplier" />

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Record movement"}</button>
            </div>
          </form>
        </section>
      </div>
    </>
  );
}
