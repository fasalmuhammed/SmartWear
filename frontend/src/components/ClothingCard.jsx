import "./ClothingCard.css";

const COLOR_MAP = {
  black:"#1a1a1a", white:"#f0ede8", red:"#e05555", blue:"#3a7bd5",
  green:"#3db87a", yellow:"#e8c13a", pink:"#e87ab0", purple:"#9b7de0",
  orange:"#e8833a", brown:"#8b6347", grey:"#888", gray:"#888",
  navy:"#1e3a5f", beige:"#d4b896", cream:"#f5f0e0", olive:"#6b7c3a",
  maroon:"#7c1f1f", teal:"#1d8a8a", coral:"#e8624a", mustard:"#c9a030",
  charcoal:"#3a3a3a"
};

export default function ClothingCard({ item, categories, onEdit, onDelete, onFavorite, onLaundry }) {
  const cat = categories.find(c => c.id === item.category_id);
  const colorHex = COLOR_MAP[item.color?.toLowerCase()] || "#555";

  return (
    <div className={`clothing-card ${item.in_laundry ? "in-laundry" : ""}`}>
      <div className="card-image">
        {item.image_url ? (
          <img src={item.image_url} alt={item.name} />
        ) : (
          <div className="card-placeholder" style={{ background: `${colorHex}22` }}>
            <div className="color-swatch" style={{ background: colorHex }} />
          </div>
        )}
        {/* Laundry overlay */}
        {item.in_laundry && (
          <div className="laundry-overlay">🧺 In Laundry</div>
        )}
        <button className={`fav-btn ${item.is_favorite ? "active" : ""}`}
          onClick={onFavorite} title="Toggle favourite">
          {item.is_favorite ? "♥" : "♡"}
        </button>
      </div>

      <div className="card-body">
        <div className="card-name">{item.name}</div>
        <div className="card-tags">
          {cat && <span className="tag">{cat.name}</span>}
          {item.fabric && <span className="tag">{item.fabric}</span>}
          {item.style && item.style !== "regular" && (
            <span className="tag tag-accent">{item.style}</span>
          )}
          {item.color && <span className="tag" style={{ textTransform:"capitalize" }}>{item.color}</span>}
        </div>
        {item.brand && <div className="card-brand">{item.brand}</div>}
      </div>

      <div className="card-actions">
        <button className="btn btn-secondary card-btn" onClick={onEdit}>Edit</button>
        <button
          className={`btn card-btn laundry-btn ${item.in_laundry ? "clean-btn" : ""}`}
          onClick={onLaundry}
          title={item.in_laundry ? "Mark as clean" : "Put in laundry"}>
          {item.in_laundry ? "✓ Clean" : "🧺"}
        </button>
        <button className="btn btn-danger card-btn" onClick={onDelete}>✕</button>
      </div>
    </div>
  );
}
