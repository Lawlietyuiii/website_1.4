import { useState } from "react";

// Pass a different `key` from the parent to reset the form (new item / switch item).
export default function ItemForm({ item, categories, suppliers, defaultReorder = 0, onSubmit, onCancel, saving }) {
  const editing = Boolean(item);
  const [f, setF] = useState({
    name: item?.name ?? "",
    sku: item?.sku ?? "",
    category: item?.category ?? "",
    quantity: item?.quantity ?? "",
    reorderLevel: item?.reorderLevel ?? defaultReorder,
    price: item?.price ?? "",
    supplier: item?.supplier?._id ?? "",
  });
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const cats = f.category && !categories.includes(f.category) ? [...categories, f.category] : categories;

  function submit(e) {
    e.preventDefault();
    onSubmit({
      ...f,
      quantity: Number(f.quantity || 0),
      reorderLevel: Number(f.reorderLevel || 0),
      price: Number(f.price || 0),
    });
  }

  return (
    <section className="panel form-panel" id="item-form">
      <div className="panel-head">
        <h2>{editing ? "Edit item" : "Add a new item"}</h2>
      </div>
      <form className="item-form" onSubmit={submit}>
        <label htmlFor="name">Item name</label>
        <input id="name" type="text" required value={f.name} onChange={set("name")} placeholder="e.g. Canned corned beef 150g" />

        <div className="two">
          <div>
            <label htmlFor="sku">SKU</label>
            <input id="sku" type="text" required value={f.sku} onChange={set("sku")} placeholder="SKU-1007" />
          </div>
          <div>
            <label htmlFor="cat">Category</label>
            <select id="cat" required value={f.category} onChange={set("category")}>
              <option value="" disabled>Choose one</option>
              {cats.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="two">
          <div>
            <label htmlFor="qty">Quantity</label>
            <input id="qty" type="number" min="0" step="1" value={f.quantity} onChange={set("quantity")} placeholder="0" />
          </div>
          <div>
            <label htmlFor="reorder">Reorder level</label>
            <input id="reorder" type="number" min="0" step="1" value={f.reorderLevel} onChange={set("reorderLevel")} placeholder="0" />
          </div>
        </div>

        <label htmlFor="price">Price (₱)</label>
        <input id="price" type="number" min="0" step="0.01" value={f.price} onChange={set("price")} placeholder="0.00" />

        <label htmlFor="supplier">Supplier (optional)</label>
        <select id="supplier" value={f.supplier} onChange={set("supplier")}>
          <option value="">No supplier</option>
          {suppliers.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
        </select>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : editing ? "Update item" : "Save item"}
          </button>
          {editing
            ? <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
            : <button type="reset" className="btn btn-ghost" onClick={() => setF({ name: "", sku: "", category: "", quantity: "", reorderLevel: defaultReorder, price: "", supplier: "" })}>Clear form</button>}
        </div>
      </form>
    </section>
  );
}
