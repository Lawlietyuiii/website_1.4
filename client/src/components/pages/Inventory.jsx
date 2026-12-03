import { useCallback, useEffect, useMemo, useState } from "react";
import PageHead from "../PageHead";
import StatsStrip from "../StatsStrip";
import InventoryTable from "../InventoryTable";
import ItemForm from "../ItemForm";
import Notice from "../Notice";
import { api } from "../../lib/api";
import { computeStats } from "../../lib/inventory";
import { useSettings } from "../../context/SettingsContext";

export default function Inventory() {
  const { settings } = useSettings();
  const [items, setItems] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [editing, setEditing] = useState(null);
  const [formKey, setFormKey] = useState(0);

  const load = useCallback(async () => {
    try {
      const [i, s] = await Promise.all([api.get("/items"), api.get("/suppliers")]);
      setItems(i);
      setSuppliers(s);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(
      (i) =>
        (category === "all" || i.category === category) &&
        (!q || i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q))
    );
  }, [items, search, category]);

  const flash = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(""), 3000); };

  function startNew() {
    setEditing(null);
    setFormKey((k) => k + 1);
    document.getElementById("item-form")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => document.getElementById("name")?.focus(), 250);
  }

  function startEdit(item) {
    setEditing(item);
    setFormKey((k) => k + 1);
    document.getElementById("item-form")?.scrollIntoView({ behavior: "smooth" });
  }

  async function save(data) {
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await api.put(`/items/${editing._id}`, data);
        flash("Item updated.");
      } else {
        await api.post("/items", data);
        flash("Item added.");
      }
      setEditing(null);
      setFormKey((k) => k + 1);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    try {
      await api.del(`/items/${item._id}`);
      if (editing?._id === item._id) { setEditing(null); setFormKey((k) => k + 1); }
      flash("Item deleted.");
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <PageHead title="Inventory" subtitle="Track what is on the shelf and what needs restocking.">
        <input className="search" type="search" placeholder="Search items or SKU" aria-label="Search items"
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn btn-primary" type="button" onClick={startNew}>Add item</button>
      </PageHead>

      <Notice error={error} success={success} />
      <StatsStrip stats={computeStats(items)} />

      <div className="workspace">
        <InventoryTable
          items={visible}
          loading={loading}
          categories={settings.categories}
          category={category}
          onCategoryChange={setCategory}
          onEdit={startEdit}
          onDelete={remove}
        />
        <ItemForm
          key={formKey}
          item={editing}
          categories={settings.categories}
          suppliers={suppliers}
          defaultReorder={settings.defaultReorderLevel}
          saving={saving}
          onSubmit={save}
          onCancel={() => { setEditing(null); setFormKey((k) => k + 1); }}
        />
      </div>
    </>
  );
}
