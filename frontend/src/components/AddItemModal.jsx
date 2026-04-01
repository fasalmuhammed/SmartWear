import { useState, useRef } from "react";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { apiUploadImage } from "../api";
import "./AddItemModal.css";

const COLORS = ["Black","White","Red","Blue","Green","Yellow","Pink","Purple",
  "Orange","Brown","Grey","Navy","Beige","Cream","Olive","Maroon","Teal","Coral","Mustard","Charcoal"];

const FABRICS = ["Cotton","Linen","Denim","Wool","Polyester","Silk","Satin",
  "Leather","Suede","Velvet","Fleece","Nylon","Chiffon","Jersey","Tweed","Canvas","Knit","Synthetic blend"];

const CATEGORY_ICONS = { Tops:"👕", Bottoms:"👖", Shoes:"👟", Outerwear:"🧥", Accessories:"⌚", Dresses:"👗", Activewear:"🏃" };

export default function AddItemModal({ item, categories, onSave, onClose }) {
  const { token } = useContext(AuthContext);
  const [form, setForm] = useState({
    name: item?.name || "",
    category_id: item?.category_id || categories[0]?.id || 1,
    color: item?.color || "black",
    fabric: item?.fabric || "Cotton",
    brand: item?.brand || "",
    image_url: item?.image_url || "",
    notes: item?.notes || "",
    is_favorite: item?.is_favorite || false,
    season: "all",
    occasion: "casual",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(item?.image_url || "");
  const [error, setError] = useState("");
  const fileRef = useRef();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const res = await apiUploadImage(token, file);
      set("image_url", res.url);
    } catch (err) {
      setError("Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setError("Item name is required"); return; }
    setSaving(true); setError("");
    try {
      await onSave({ ...form, category_id: Number(form.category_id) });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="add-modal">
        <div className="add-modal-title">{item ? "Edit item" : "Add clothing item"}</div>
        <form onSubmit={submit}>

          <div className="field">
            <label className="label">Item name *</label>
            <input className="input" placeholder="e.g. White linen shirt" value={form.name}
              onChange={e => set("name", e.target.value)} required />
          </div>

          <div className="field-row">
            <div className="field">
              <label className="label">Category *</label>
              <select className="input" value={form.category_id} onChange={e => set("category_id", e.target.value)}>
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
              <label className="label">Fabric type</label>
              <select className="input" value={form.fabric} onChange={e => set("fabric", e.target.value)}>
                {FABRICS.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="label">Brand (optional)</label>
              <input className="input" placeholder="e.g. Zara, H&M" value={form.brand}
                onChange={e => set("brand", e.target.value)} />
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
            <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }}
              onChange={handleFileChange} />
            {preview && (
              <button type="button" className="btn btn-ghost" style={{ fontSize: 12, marginTop: 6 }}
                onClick={() => { setPreview(""); set("image_url", ""); }}>
                Remove photo
              </button>
            )}
          </div>

          <div className="field">
            <label className="label">Notes (optional)</label>
            <textarea className="input" rows={2} placeholder="Any notes about this item..."
              value={form.notes} onChange={e => set("notes", e.target.value)} style={{ resize: "vertical" }} />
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
