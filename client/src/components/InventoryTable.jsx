import { statusOf, peso } from "../lib/inventory";

export default function InventoryTable({ items, categories, category, onCategoryChange, onEdit, onDelete, loading }) {
  return (
    <section className="panel table-panel">
      <div className="panel-head">
        <h2>All items</h2>
        <select className="select-sm" aria-label="Filter by category" value={category}
          onChange={(e) => onCategoryChange(e.target.value)}>
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Category</th>
              <th>Stock level</th>
              <th className="num">Price</th>
              <th>Status</th>
              <th><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => {
              const s = statusOf(i);
              const pct = Math.min(100, Math.round((i.quantity / Math.max(1, i.reorderLevel * 3)) * 100));
              return (
                <tr key={i._id}>
                  <td>
                    <span className="item-name">{i.name}</span>
                    <span className="item-sku">{i.sku}</span>
                  </td>
                  <td>{i.category}</td>
                  <td>
                    <div className="level-row">
                      <div className={`level ${s.key}`} role="img" aria-label={`${i.quantity} units, reorder at ${i.reorderLevel}`}>
                        <span style={{ width: `${pct}%` }} />
                        <i style={{ left: "33.3%" }} title="Reorder level" />
                      </div>
                      <span className="qty">{i.quantity}</span>
                    </div>
                  </td>
                  <td className="num">{peso(i.price)}</td>
                  <td><span className={`badge ${s.key}`}>{s.text}</span></td>
                  <td className="row-actions">
                    <button type="button" className="link-btn" onClick={() => onEdit(i)}>Edit</button>
                    <button type="button" className="link-btn danger" onClick={() => onDelete(i)}>Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!items.length && <p className="empty">{loading ? "Loading items…" : "No items found."}</p>}
      </div>
      <p className="table-foot">The tick on each bar marks the reorder level.</p>
    </section>
  );
}
