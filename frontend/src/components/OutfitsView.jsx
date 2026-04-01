import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { apiGetOutfits, apiCreateOutfit, apiDeleteOutfit, apiGetItems, apiGetCategories } from "../api";
import OutfitCard from "./OutfitCard";
import CreateOutfitModal from "./CreateOutfitModal";
import "./OutfitsView.css";

export default function OutfitsView() {
  const { token } = useContext(AuthContext);
  const [outfits, setOutfits] = useState([]);
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([apiGetOutfits(token), apiGetItems(token), apiGetCategories()])
      .then(([o, i, c]) => {
        setOutfits(Array.isArray(o) ? o : []);
        setItems(Array.isArray(i) ? i : []);
        setCategories(Array.isArray(c) ? c : []);
      }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (data) => {
    const created = await apiCreateOutfit(token, data);
    setOutfits(prev => [created, ...prev]);
    setShowModal(false);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this outfit?")) return;
    await apiDeleteOutfit(token, id);
    setOutfits(prev => prev.filter(o => o.id !== id));
  };

  return (
    <div className="outfits-view">
      <div className="outfits-toolbar">
        <div className="outfits-count">
          {outfits.length} outfit{outfits.length !== 1 ? "s" : ""}
          {outfits.filter(o => o.ai_generated).length > 0 && (
            <span className="ai-count-badge">
              ✦ {outfits.filter(o => o.ai_generated).length} AI
            </span>
          )}
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          + Create outfit
        </button>
      </div>

      {loading ? (
        <div className="outfits-empty"><div className="loader" /></div>
      ) : outfits.length === 0 ? (
        <div className="outfits-empty">
          <div className="empty-icon">✨</div>
          <div className="empty-title">No outfits yet</div>
          <div className="empty-sub">Create a manual outfit or use the AI Stylist tab</div>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setShowModal(true)}>
            + Create outfit
          </button>
        </div>
      ) : (
        <div className="outfits-grid">
          {outfits.map(outfit => (
            <OutfitCard key={outfit.id} outfit={outfit} categories={categories}
              onDelete={() => handleDelete(outfit.id)} />
          ))}
        </div>
      )}

      {showModal && (
        <CreateOutfitModal items={items} categories={categories}
          onCreate={handleCreate} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}
