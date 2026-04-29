import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { apiGetItems, apiAddItem, apiUpdateItem, apiDeleteItem, apiToggleFavorite, apiToggleLaundry, apiGetCategories } from "../api";
import ClothingCard from "./ClothingCard";
import AddItemModal from "./AddItemModal";
import "./WardrobeView.css";

const CATEGORY_ICONS = {
  Tops:"👕", Bottoms:"👖", Shoes:"👟", Outerwear:"🧥",
  Accessories:"⌚", Dresses:"👗", Activewear:"🏃"
};

export default function WardrobeView() {
  const { token } = useContext(AuthContext);
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [activeCat, setActiveCat] = useState(null);
  const [activeView, setActiveView] = useState("wardrobe"); // "wardrobe" | "laundry"
  const [search, setSearch] = useState("");

  const load = (catId = null) => {
    setLoading(true);
    const f = {};
    if (catId) f.category_id = catId;
    // For laundry view, only show laundry items
    if (activeView === "laundry") f.show_laundry = true;
    else f.show_laundry = false;
    apiGetItems(token, f)
      .then(data => { if (Array.isArray(data)) setItems(data); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { apiGetCategories().then(setCategories); }, []);
  useEffect(() => { load(activeCat); }, [activeCat, activeView]);

  const handleSave = async (data) => {
    if (editItem) {
      const updated = await apiUpdateItem(token, editItem.id, data);
      setItems(prev => prev.map(i => i.id === updated.id ? updated : i));
    } else {
      const created = await apiAddItem(token, data);
      setItems(prev => [created, ...prev]);
    }
    setShowModal(false); setEditItem(null);
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this item?")) return;
    await apiDeleteItem(token, id);
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const handleFavorite = async (id) => {
    const res = await apiToggleFavorite(token, id);
    setItems(prev => prev.map(i => i.id === id ? { ...i, is_favorite: res.is_favorite } : i));
  };

  const handleLaundry = async (id) => {
    await apiToggleLaundry(token, id);
    // Reload to reflect the change correctly in current view
    load(activeCat);
  };

  const filtered = items.filter(i =>
    !search ||
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    (i.brand || "").toLowerCase().includes(search.toLowerCase())
  );

  const countForCat = (catId) => items.filter(i => i.category_id === catId).length;
  const laundryCount = items.filter(i => i.in_laundry).length;

  return (
    <div className="wardrobe-view">
      {/* View switcher — Wardrobe | Laundry */}
      <div className="view-switcher">
        <button className={`view-tab ${activeView === "wardrobe" ? "active" : ""}`}
          onClick={() => { setActiveView("wardrobe"); setActiveCat(null); }}>
          👔 Wardrobe
        </button>
        <button className={`view-tab ${activeView === "laundry" ? "active" : ""}`}
          onClick={() => { setActiveView("laundry"); setActiveCat(null); }}>
          🧺 Laundry Basket
          {laundryCount > 0 && <span className="laundry-badge">{laundryCount}</span>}
        </button>
      </div>

      {activeView === "laundry" ? (
        // ── Laundry basket view ──────────────────────
        <div className="laundry-view">
          <div className="laundry-header">
            <div className="laundry-info">
              <span className="laundry-icon-big">🧺</span>
              <div>
                <div className="laundry-title">Laundry Basket</div>
                <div className="laundry-sub">
                  {filtered.length === 0
                    ? "Your laundry basket is empty"
                    : `${filtered.length} item${filtered.length !== 1 ? "s" : ""} waiting to be washed`}
                </div>
              </div>
            </div>
            {filtered.length > 0 && (
              <button className="btn btn-secondary" onClick={async () => {
                if (!confirm("Mark all items as clean?")) return;
                for (const item of filtered) {
                  await apiToggleLaundry(token, item.id);
                }
                load(activeCat);
              }}>
                ✓ All clean
              </button>
            )}
          </div>

          {loading ? (
            <div className="wardrobe-empty"><div className="loader" /></div>
          ) : filtered.length === 0 ? (
            <div className="wardrobe-empty">
              <div className="empty-icon">✨</div>
              <div className="empty-title">All clothes are clean!</div>
              <div className="empty-sub">Put clothes in laundry from the Wardrobe tab</div>
            </div>
          ) : (
            <div className="clothing-grid">
              {filtered.map(item => (
                <ClothingCard key={item.id} item={item} categories={categories}
                  onEdit={() => { setEditItem(item); setShowModal(true); }}
                  onDelete={() => handleDelete(item.id)}
                  onFavorite={() => handleFavorite(item.id)}
                  onLaundry={() => handleLaundry(item.id)} />
              ))}
            </div>
          )}
        </div>
      ) : (
        // ── Normal wardrobe view ─────────────────────
        <>
          <div className="wardrobe-toolbar">
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input className="search-input" placeholder="Search items..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button className="btn btn-primary" onClick={() => { setEditItem(null); setShowModal(true); }}>
              + Add Item
            </button>
          </div>

          <div className="cat-tabs">
            <button className={`cat-tab ${activeCat === null ? "active" : ""}`}
              onClick={() => setActiveCat(null)}>
              <span className="cat-tab-icon">👔</span>
              All <span className="cat-count">{items.length}</span>
            </button>
            {categories.map(c => (
              <button key={c.id} className={`cat-tab ${activeCat === c.id ? "active" : ""}`}
                onClick={() => setActiveCat(c.id)}>
                <span className="cat-tab-icon">{CATEGORY_ICONS[c.name] || "👔"}</span>
                {c.name} <span className="cat-count">{countForCat(c.id)}</span>
              </button>
            ))}
          </div>

          {loading ? (
            <div className="wardrobe-empty"><div className="loader" /></div>
          ) : filtered.length === 0 ? (
            <div className="wardrobe-empty">
              <div className="empty-icon">👗</div>
              <div className="empty-title">{items.length === 0 ? "Your wardrobe is empty" : "No items found"}</div>
              <div className="empty-sub">{items.length === 0 ? "Add your first clothing item to get started" : "Try a different search or category"}</div>
              {items.length === 0 && (
                <button className="btn btn-primary" style={{ marginTop:16 }} onClick={() => setShowModal(true)}>
                  + Add first item
                </button>
              )}
            </div>
          ) : (
            <div className="clothing-grid">
              {filtered.map(item => (
                <ClothingCard key={item.id} item={item} categories={categories}
                  onEdit={() => { setEditItem(item); setShowModal(true); }}
                  onDelete={() => handleDelete(item.id)}
                  onFavorite={() => handleFavorite(item.id)}
                  onLaundry={() => handleLaundry(item.id)} />
              ))}
            </div>
          )}
        </>
      )}

      {showModal && (
        <AddItemModal item={editItem} categories={categories}
          onSave={handleSave} onClose={() => { setShowModal(false); setEditItem(null); }} />
      )}
    </div>
  );
}
