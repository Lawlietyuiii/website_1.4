import { useEffect, useState } from "react";
import PageHead from "../PageHead";
import Notice from "../Notice";
import { useSettings } from "../../context/SettingsContext";

export default function Settings() {
  const { settings, saveSettings } = useSettings();
  const [f, setF] = useState(settings);
  const [newCat, setNewCat] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // settings load asynchronously, so sync once they arrive
  useEffect(() => { setF(settings); }, [settings]);

  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  function addCategory() {
    const c = newCat.trim();
    if (!c || f.categories.some((x) => x.toLowerCase() === c.toLowerCase())) return;
    setF((p) => ({ ...p, categories: [...p.categories, c] }));
    setNewCat("");
  }
  const removeCategory = (c) => setF((p) => ({ ...p, categories: p.categories.filter((x) => x !== c) }));

  async function submit(e) {
    e.preventDefault();
    setSaving(true); setError(""); setSuccess("");
    try {
      await saveSettings({ ...f, defaultReorderLevel: Number(f.defaultReorderLevel || 0) });
      setSuccess("Settings saved.");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  return (
    <>
      <PageHead title="Settings" subtitle="Store details, defaults and item categories." />
      <Notice error={error} success={success} />
      <form onSubmit={submit} className="grid-2">
        <section className="panel form-panel">
          <div className="panel-head"><h2>Store &amp; manager</h2></div>
          <div className="item-form">
            <label htmlFor="st-name">Store name</label>
            <input id="st-name" value={f.storeName} onChange={set("storeName")} />
            <label htmlFor="st-mgr">Manager name</label>
            <input id="st-mgr" value={f.managerName} onChange={set("managerName")} />
            <label htmlFor="st-role">Role</label>
            <input id="st-role" value={f.managerRole} onChange={set("managerRole")} />
            <label htmlFor="st-reorder">Default reorder level for new items</label>
            <input id="st-reorder" type="number" min="0" value={f.defaultReorderLevel} onChange={set("defaultReorderLevel")} />
          </div>
        </section>

        <section className="panel form-panel">
          <div className="panel-head"><h2>Categories</h2></div>
          <div className="item-form">
            <ul className="chips">
              {f.categories.map((c) => (
                <li key={c}>{c}<button type="button" aria-label={`Remove ${c}`} onClick={() => removeCategory(c)}>×</button></li>
              ))}
            </ul>
            <label htmlFor="st-cat">Add a category</label>
            <div className="inline-add">
              <input id="st-cat" value={newCat} onChange={(e) => setNewCat(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCategory(); } }} placeholder="e.g. Snacks" />
              <button type="button" className="btn btn-ghost" onClick={addCategory}>Add</button>
            </div>
          </div>
        </section>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save settings"}</button>
        </div>
      </form>
    </>
  );
}
