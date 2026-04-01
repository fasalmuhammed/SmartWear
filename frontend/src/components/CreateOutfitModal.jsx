import { useState } from "react";

const OCCASIONS = ["casual","formal","sport","party","work"];
const SEASONS = ["all","spring","summer","autumn","winter"];
const CATEGORY_ICONS = { Tops:"👕", Bottoms:"👖", Shoes:"👟", Outerwear:"🧥", Accessories:"⌚", Dresses:"👗", Activewear:"🏃" };

export default function CreateOutfitModal({ items, categories, onCreate, onClose }) {
  const [form, setForm] = useState({ name:"", occasion:"casual", season:"all", notes:"" });
  const [selected, setSelected] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const toggleItem = (id) => setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  const catName = (item) => categories.find(c => c.id === item.category_id)?.name || "";
  const catIcon = (item) => CATEGORY_ICONS[catName(item)] || "👔";

  const submit = async (e) => {
    e.preventDefault();
    if (selected.length === 0) { setError("Select at least one item"); return; }
    setSaving(true); setError("");
    try { await onCreate({ ...form, item_ids: selected }); }
    catch (err) { setError(err.message); setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth:600 }}>
        <div className="modal-title">Create outfit</div>
        <form onSubmit={submit}>
          <div className="field">
            <label className="label">Outfit name</label>
            <input className="input" placeholder="e.g. Summer casual look" value={form.name}
              onChange={e => set("name", e.target.value)} />
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <div className="field">
              <label className="label">Occasion</label>
              <select className="input" value={form.occasion} onChange={e => set("occasion", e.target.value)}>
                {OCCASIONS.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase()+o.slice(1)}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="label">Season</label>
              <select className="input" value={form.season} onChange={e => set("season", e.target.value)}>
                {SEASONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div className="field">
            <label className="label">Select items ({selected.length} selected)</label>
            <div style={{ maxHeight:240, overflowY:"auto", display:"flex", flexDirection:"column", gap:6, marginTop:6 }}>
              {items.length === 0 && <div style={{ color:"var(--text3)", fontSize:13 }}>No items in wardrobe yet.</div>}
              {items.map(item => (
                <label key={item.id} style={{
                  display:"flex", alignItems:"center", gap:10, padding:"8px 12px",
                  background: selected.includes(item.id) ? "var(--accent-dim)" : "var(--surface2)",
                  border:`1px solid ${selected.includes(item.id) ? "rgba(201,169,110,0.3)" : "var(--border)"}`,
                  borderRadius:8, cursor:"pointer", transition:"all 0.15s"
                }}>
                  <input type="checkbox" checked={selected.includes(item.id)}
                    onChange={() => toggleItem(item.id)} style={{ width:"auto" }} />
                  <span style={{ fontSize:16 }}>{catIcon(item)}</span>
                  <span style={{ flex:1, fontSize:14 }}>{item.name}</span>
                  {item.fabric && <span className="tag" style={{ fontSize:11 }}>{item.fabric}</span>}
                  {item.color && <span className="tag" style={{ fontSize:11, textTransform:"capitalize" }}>{item.color}</span>}
                </label>
              ))}
            </div>
          </div>
          <div className="field">
            <label className="label">Notes (optional)</label>
            <textarea className="input" rows={2} placeholder="Any styling notes..."
              value={form.notes} onChange={e => set("notes", e.target.value)} style={{ resize:"vertical" }} />
          </div>
          {error && <div style={{ color:"var(--danger)", fontSize:13, marginBottom:12 }}>{error}</div>}
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Creating..." : "Create outfit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
