import "./OutfitCard.css";

const OCCASION_COLORS = {
  casual:"#5cc98e", formal:"#c9a96e", sport:"#3a9de0", party:"#e87ab0", work:"#9b7de0"
};

export default function OutfitCard({ outfit, categories, onDelete }) {
  const catName = (item) => item.category?.name || categories.find(c => c.id === item.category_id)?.name || "";

  return (
    <div className="outfit-card">
      <div className="outfit-header">
        <div className="outfit-name">{outfit.name || "Untitled outfit"}</div>
        <div className="outfit-meta">
          <span className="tag" style={{
            borderColor: (OCCASION_COLORS[outfit.occasion] || "#888") + "44",
            color: OCCASION_COLORS[outfit.occasion] || "#888",
            background: (OCCASION_COLORS[outfit.occasion] || "#888") + "18"
          }}>{outfit.occasion}</span>
          <span className="tag">{outfit.season}</span>
          {outfit.ai_generated && <span className="tag tag-ai">✦ AI</span>}
        </div>
      </div>

      <div className="outfit-items-list">
        {(!outfit.items || outfit.items.length === 0) && (
          <div className="outfit-empty-items">No items</div>
        )}
        {outfit.items?.map(item => (
          <div key={item.id} className="outfit-item-row">
            {item.image_url ? (
              <img src={item.image_url} alt={item.name} className="outfit-item-thumb" />
            ) : (
              <div className="outfit-item-dot" />
            )}
            <div className="outfit-item-name">{item.name}</div>
            <div className="outfit-item-meta">
              {catName(item) && <span>{catName(item)}</span>}
              {item.fabric && <span>{item.fabric}</span>}
            </div>
          </div>
        ))}
      </div>

      {outfit.notes && (
        <div className="outfit-notes">"{outfit.notes}"</div>
      )}

      <div className="outfit-footer">
        <span className="outfit-date">{new Date(outfit.created_at).toLocaleDateString()}</span>
        <button className="btn btn-danger" style={{ padding:"6px 14px", fontSize:12 }} onClick={onDelete}>
          Delete
        </button>
      </div>
    </div>
  );
}
