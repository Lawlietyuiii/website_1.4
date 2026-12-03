import { useCallback, useEffect, useState } from "react";
import PageHead from "../PageHead";
import Notice from "../Notice";
import { api } from "../../lib/api";

const EMPTY = { name: "", contactPerson: "", phone: "", email: "", address: "" };

function SupplierForm({ supplier, onSubmit, onCancel, saving }) {
  const [f, setF] = useState(supplier ? { ...EMPTY, ...supplier } : EMPTY);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  return (
    <section className="panel form-panel" id="supplier-form">
      <div className="panel-head"><h2>{supplier ? "Edit supplier" : "Add a supplier"}</h2></div>
      <form className="item-form" onSubmit={(e) => { e.preventDefault(); onSubmit(f); }}>
        <label htmlFor="s-name">Supplier name</label>
        <input id="s-name" required value={f.name} onChange={set("name")} placeholder="e.g. Metro Wholesale Trading" />
        <label htmlFor="s-contact">Contact person</label>
        <input id="s-contact" value={f.contactPerson} onChange={set("contactPerson")} />
        <div className="two">
          <div>
            <label htmlFor="s-phone">Phone</label>
            <input id="s-phone" value={f.phone} onChange={set("phone")} />
          </div>
          <div>
            <label htmlFor="s-email">Email</label>
            <input id="s-email" type="email" value={f.email} onChange={set("email")} />
          </div>
        </div>
        <label htmlFor="s-address">Address</label>
        <input id="s-address" value={f.address} onChange={set("address")} />
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : supplier ? "Update supplier" : "Save supplier"}
          </button>
          {supplier && <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>}
        </div>
      </form>
    </section>
  );
}

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [formKey, setFormKey] = useState(0);

  const load = useCallback(async () => {
    try { setSuppliers(await api.get("/suppliers")); setError(""); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const flash = (m) => { setSuccess(m); setTimeout(() => setSuccess(""), 3000); };
  const reset = () => { setEditing(null); setFormKey((k) => k + 1); };

  async function save(data) {
    setSaving(true); setError("");
    try {
      if (editing) { await api.put(`/suppliers/${editing._id}`, data); flash("Supplier updated."); }
      else { await api.post("/suppliers", data); flash("Supplier added."); }
      reset(); await load();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }

  async function remove(s) {
    if (!window.confirm(`Delete "${s.name}"? Items using this supplier will be left without one.`)) return;
    try { await api.del(`/suppliers/${s._id}`); flash("Supplier deleted."); if (editing?._id === s._id) reset(); await load(); }
    catch (e) { setError(e.message); }
  }

  const q = search.trim().toLowerCase();
  const visible = suppliers.filter((s) => !q || [s.name, s.contactPerson, s.email].some((v) => v?.toLowerCase().includes(q)));

  return (
    <>
      <PageHead title="Suppliers" subtitle="Who you buy from and how to reach them.">
        <input className="search" type="search" placeholder="Search suppliers" aria-label="Search suppliers"
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn btn-primary" type="button" onClick={reset}>Add supplier</button>
      </PageHead>
      <Notice error={error} success={success} />
      <div className="workspace">
        <section className="panel table-panel">
          <div className="panel-head"><h2>All suppliers</h2></div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Supplier</th><th>Contact</th><th className="num">Items</th><th><span className="sr-only">Actions</span></th></tr>
              </thead>
              <tbody>
                {visible.map((s) => (
                  <tr key={s._id}>
                    <td>
                      <span className="item-name">{s.name}</span>
                      <span className="item-sku">{s.address}</span>
                    </td>
                    <td>
                      {s.contactPerson}
                      <span className="item-sku">{[s.phone, s.email].filter(Boolean).join(" · ")}</span>
                    </td>
                    <td className="num">{s.itemCount}</td>
                    <td className="row-actions">
                      <button type="button" className="link-btn" onClick={() => { setEditing(s); setFormKey((k) => k + 1); }}>Edit</button>
                      <button type="button" className="link-btn danger" onClick={() => remove(s)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!visible.length && <p className="empty">{loading ? "Loading suppliers…" : "No suppliers found."}</p>}
          </div>
        </section>
        <SupplierForm key={formKey} supplier={editing} saving={saving} onSubmit={save} onCancel={reset} />
      </div>
    </>
  );
}
