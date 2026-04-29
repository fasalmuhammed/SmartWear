import { useState, useRef, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { apiUploadImage } from "../api";
import "./AddItemModal.css";

const CATEGORY_CONFIG = {
  Tops: {
    fabrics: ["Cotton","Linen","Polyester","Jersey","Silk","Satin","Wool","Knit","Chiffon","Synthetic blend"],
    styles: ["T-shirt","Shirt","Polo","Hoodie","Sweatshirt","Tank top","Kurta","Sleeveless"],
  },
  Bottoms: {
    fabrics: ["Denim","Cotton","Linen","Polyester","Wool","Corduroy","Jersey","Synthetic blend"],
    styles: ["Jeans","Formal pants","Shorts","Track pants","Joggers","Chinos","Linen pants","Cargo pants"],
  },
  Shoes: {
    fabrics: ["Leather","Suede","Canvas","Mesh","Rubber","Synthetic","Knit"],
    styles: ["Sneakers","Formal shoes","Boots","Sandals","Loafers","Sports shoes","Slippers","Oxford"],
  },
  Outerwear: {
    fabrics: ["Wool","Denim","Leather","Polyester","Cotton","Down","Fleece","Synthetic blend"],
    styles: ["Denim jacket","Blazer","Coat","Hoodie jacket","Windbreaker","Leather jacket","Parka","Cardigan"],
  },
  Accessories: {
    fabrics: ["Leather","Metal","Fabric","Plastic","Gold","Silver","Wood","Rubber"],
    styles: ["Watch","Belt","Cap","Bag","Sunglasses","Chain","Bracelet","Earrings","Ring","Scarf","Wallet","Tie"],
  },
  Dresses: {
    fabrics: ["Cotton","Silk","Chiffon","Linen","Polyester","Satin","Jersey","Lace","Velvet"],
    styles: ["Casual dress","Formal dress","Maxi dress","Mini dress","Midi dress","Kurta","Saree","Salwar"],
  },
  Activewear: {
    fabrics: ["Polyester","Spandex","Nylon","Cotton","Mesh","Moisture-wicking","Compression"],
    styles: ["Jersey","T-shirt","Shorts","Track pants","Tights","Sports jacket","Tank top","Sports bra"],
  },
};

const COLORS = ["Black","White","Red","Blue","Green","Yellow","Pink","Purple",
  "Orange","Brown","Grey","Navy","Beige","Cream","Olive","Maroon","Teal","Coral","Mustard","Charcoal","Denim","Khaki"];

const CATEGORY_ICONS = { Tops:"👕", Bottoms:"👖", Shoes:"👟", Outerwear:"🧥", Accessories:"⌚", Dresses:"👗", Activewear:"🏃" };

export default function AddItemModal({ item, categories, onSave, onClose }) {
  const { token } = useContext(AuthContext);
  const defaultCatId = item?.category_id || categories[0]?.id || 1;
  const initCatName  = categories.find(c => c.id === defaultCatId)?.name || "Tops";
  const initConfig   = CATEGORY_CONFIG[initCatName] || CATEGORY_CONFIG["Tops"];

  const [form, setForm] = useState({
    name: item?.name || "", category_id: defaultCatId,
    color: item?.color || "black",
    fabric: item?.fabric || initConfig.fabrics[0],
    style: item?.style || initConfig.styles[0],
    brand: item?.brand || "",
    image_url: item?.image_url || "",
    notes: item?.notes || "",
    is_favorite: item?.is_favorite || false,
    in_laundry: item?.in_laundry || false,
    season: item?.season || "all",
    occasion: item?.occasion || "casual",
  });

  const [activeCatName, setActiveCatName] = useState(initCatName);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(item?.image_url || "");
  const [error, setError] = useState("");
  const fileRef = useRef();

  const catConfig = CATEGORY_CONFIG[activeCatName] || CATEGORY_CONFIG["Tops"];
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleCategoryChange = (catId) => {
    const catName = categories.find(c => c.id == catId)?.name || "Tops";
    const config  = CATEGORY_CONFIG[catName] || CATEGORY_CONFIG["Tops"];
    setActiveCatName(catName);
    setForm(f => ({ ...f, category_id: catId, fabric: config.fabrics[0], style: config.styles[0] }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const res = await apiUploadImage(token, file);
      set("image_url", res.url);
    } catch { setError("Image upload failed."); }
    finally { setUploading(false); }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setError("Item name is required"); return; }
    setSaving(true); setError("");
    try {
      await onSave({ ...form, category_id: Number(form.category_id) });
    } catch (err) { setError(err.message); setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="add-modal">
        <div className="add-modal-title">{item ? "Edit item" : "Add clothing item"}</div>
        <form onSubmit={submit}>

          <div className="field">
            <label className="label">Item name *</label>
            <input className="input" placeholder="e.g. White linen shirt"
              value={form.name} onChange={e => set("name", e.target.value)} required />
          </div>

          <div className="field-row">
            <div className="field">
              <label className="label">Category *</label>
              <select className="input" value={form.category_id}
                onChange={e => handleCategoryChange(e.target.value)}>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{CATEGORY_ICONS[c.name] || "👔"} {c.name}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="label">Color</label>
              <select className="input" value={form.color} onChange={e => set("color", e.target.value)}>
                {COLORS.map(c => <option key={c} value={c.toLowerCase()}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label className="label">Style 👗</label>
              <select className="input" value={form.style} onChange={e => set("style", e.target.value)}>
                {catConfig.styles.map(s => <option key={s} value={s.toLowerCase()}>{s}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="label">{activeCatName === "Shoes" ? "Material" : "Fabric"}</label>
              <select className="input" value={form.fabric} onChange={e => set("fabric", e.target.value)}>
                {catConfig.fabrics.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>

          <div className="field-row" style={{ flexWrap:"wrap" }}>
            <div className="field" style={{ flex:"1", minWidth:"140px" }}>
              <label className="label">Brand (optional)</label>
              <input className="input" placeholder="e.g. Nike, Zara"
                value={form.brand} onChange={e => set("brand", e.target.value)} />
            </div>
          </div>

          <div className="field">
            <label className="label">Photo (optional)</label>
            <div className="photo-upload-area" onClick={() => fileRef.current.click()}>
              {preview ? (
                <img src={preview} alt="preview" className="photo-preview" />
              ) : (
                <div className="photo-placeholder">
                  <span className="photo-icon">📷</span>
                  <span className="photo-text">Click to upload photo</span>
                  <span className="photo-hint">JPG, PNG, WEBP supported</span>
                </div>
              )}
              {uploading && <div className="photo-uploading">Uploading...</div>}
            </div>
            <input ref={fileRef} type="file" accept="image/*"
              style={{ display:"none" }} onChange={handleFileChange} />
            {preview && (
              <button type="button" className="btn btn-ghost" style={{ fontSize:12, marginTop:6 }}
                onClick={() => { setPreview(""); set("image_url",""); }}>Remove photo</button>
            )}
          </div>

          <div className="field">
            <label className="label">Notes (optional)</label>
            <textarea className="input" rows={2} placeholder="Any notes..."
              value={form.notes} onChange={e => set("notes", e.target.value)} style={{ resize:"vertical" }} />
          </div>

          <div className="field fav-field">
            <input type="checkbox" id="fav" checked={form.is_favorite}
              onChange={e => set("is_favorite", e.target.checked)} />
            <label htmlFor="fav">Mark as favourite ♥</label>
          </div>

          {error && <div className="modal-error">{error}</div>}

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
              {saving ? "Saving..." : (item ? "Save changes" : "Add to wardrobe")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
