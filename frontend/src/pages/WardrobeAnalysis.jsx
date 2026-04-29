import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { apiGetItems, apiGetCategories } from "../api";
import "./WardrobeAnalysis.css";

const OCCASION_COLORS = {
  casual: "#5cc98e", formal: "#c9a96e", sport: "#3a9de0",
  party: "#e87ab0", work: "#9b7de0"
};

const SEASON_COLORS = {
  all: "#888", spring: "#5cc98e", summer: "#e8c13a",
  autumn: "#e8833a", winter: "#3a9de0"
};

const CAT_ICONS = {
  Tops:"👕", Bottoms:"👖", Shoes:"👟", Outerwear:"🧥",
  Accessories:"⌚", Dresses:"👗", Activewear:"🏃"
};

// Simple bar chart component
function BarChart({ data, colorMap, title }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="chart-wrap">
      <div className="chart-title">{title}</div>
      <div className="bar-chart">
        {data.map((d, i) => (
          <div key={i} className="bar-row">
            <div className="bar-label">{d.label}</div>
            <div className="bar-track">
              <div className="bar-fill"
                style={{
                  width: `${(d.value / max) * 100}%`,
                  background: colorMap?.[d.label.toLowerCase()] || "#c9a96e"
                }} />
              <span className="bar-value">{d.value}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Donut / pie chart using SVG
function DonutChart({ data, title, colorMap }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const colors = ["#c9a96e","#5cc98e","#3a9de0","#e87ab0","#9b7de0","#e8833a","#e8c13a"];
  let cumulative = 0;

  const segments = data.map((d, i) => {
    const pct = d.value / total;
    const start = cumulative;
    cumulative += pct;
    return { ...d, pct, start, color: colorMap?.[d.label.toLowerCase()] || colors[i % colors.length] };
  });

  const polarToXY = (pct) => {
    const angle = pct * 2 * Math.PI - Math.PI / 2;
    return { x: 50 + 36 * Math.cos(angle), y: 50 + 36 * Math.sin(angle) };
  };

  return (
    <div className="chart-wrap">
      <div className="chart-title">{title}</div>
      <div className="donut-layout">
        <svg viewBox="0 0 100 100" className="donut-svg">
          {segments.map((seg, i) => {
            if (seg.pct === 0) return null;
            const start = polarToXY(seg.start);
            const end = polarToXY(seg.start + seg.pct);
            const large = seg.pct > 0.5 ? 1 : 0;
            if (seg.pct >= 1) {
              return <circle key={i} cx="50" cy="50" r="36" fill="none" stroke={seg.color} strokeWidth="18" />;
            }
            return (
              <path key={i}
                d={`M50 50 L${start.x} ${start.y} A36 36 0 ${large} 1 ${end.x} ${end.y} Z`}
                fill={seg.color} stroke="var(--surface)" strokeWidth="1.5" />
            );
          })}
          <circle cx="50" cy="50" r="24" fill="var(--surface)" />
          <text x="50" y="47" textAnchor="middle" fontSize="11" fill="var(--color-text-primary)" fontWeight="500">{total}</text>
          <text x="50" y="57" textAnchor="middle" fontSize="7" fill="var(--color-text-secondary)">items</text>
        </svg>
        <div className="donut-legend">
          {segments.map((seg, i) => (
            <div key={i} className="legend-item">
              <span className="legend-dot" style={{ background: seg.color }} />
              <span className="legend-label">{seg.label}</span>
              <span className="legend-pct">{Math.round(seg.pct * 100)}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function WardrobeAnalysis() {
  const { token } = useContext(AuthContext);
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiGetItems(token), apiGetCategories()])
      .then(([i, c]) => {
        setItems(Array.isArray(i) ? i : []);
        setCategories(Array.isArray(c) ? c : []);
      }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="wa-loading"><div className="loader" /></div>;

  const cleanItems = items.filter(i => !i.in_laundry);
  const laundryItems = items.filter(i => i.in_laundry);
  const total = items.length;

  // Category breakdown
  const catData = categories.map(c => ({
    label: c.name,
    value: cleanItems.filter(i => i.category_id === c.id).length
  })).filter(d => d.value > 0).sort((a, b) => b.value - a.value);

  // Occasion breakdown
  const occasions = ["casual","formal","sport","party","work"];
  const occData = occasions.map(o => ({
    label: o.charAt(0).toUpperCase() + o.slice(1),
    value: cleanItems.filter(i => i.occasion === o).length
  })).filter(d => d.value > 0);

  // Season breakdown
  const seasons = ["all","spring","summer","autumn","winter"];
  const seasonData = seasons.map(s => ({
    label: s.charAt(0).toUpperCase() + s.slice(1),
    value: cleanItems.filter(i => i.season === s).length
  })).filter(d => d.value > 0);

  // Color breakdown
  const colorCount = {};
  cleanItems.forEach(i => {
    if (i.color) colorCount[i.color] = (colorCount[i.color] || 0) + 1;
  });
  const colorData = Object.entries(colorCount)
    .map(([label, value]) => ({ label: label.charAt(0).toUpperCase() + label.slice(1), value }))
    .sort((a, b) => b.value - a.value).slice(0, 6);

  // Fabric breakdown
  const fabricCount = {};
  cleanItems.forEach(i => { if (i.fabric) fabricCount[i.fabric] = (fabricCount[i.fabric] || 0) + 1; });
  const fabricData = Object.entries(fabricCount)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value).slice(0, 6);

  // Wardrobe gaps / what's missing
  const IDEAL = { Tops:5, Bottoms:4, Shoes:3, Outerwear:2, Accessories:3, Dresses:2, Activewear:2 };
  const gaps = categories.map(c => {
    const have = cleanItems.filter(i => i.category_id === c.id).length;
    const need = IDEAL[c.name] || 2;
    return { name: c.name, have, need, missing: Math.max(0, need - have), icon: CAT_ICONS[c.name] || "👔" };
  }).filter(g => g.missing > 0).sort((a, b) => b.missing - a.missing);

  // Versatility score
  const hasEssentials = {
    "Has Tops": cleanItems.some(i => categories.find(c => c.id === i.category_id)?.name === "Tops"),
    "Has Bottoms": cleanItems.some(i => categories.find(c => c.id === i.category_id)?.name === "Bottoms"),
    "Has Shoes": cleanItems.some(i => categories.find(c => c.id === i.category_id)?.name === "Shoes"),
    "Has casual wear": cleanItems.some(i => i.occasion === "casual"),
    "Has formal wear": cleanItems.some(i => i.occasion === "formal"),
    "Has outerwear": cleanItems.some(i => categories.find(c => c.id === i.category_id)?.name === "Outerwear"),
    "Variety of colors": Object.keys(colorCount).length >= 4,
    "Multiple seasons": new Set(cleanItems.map(i => i.season)).size >= 2,
  };
  const score = Math.round((Object.values(hasEssentials).filter(Boolean).length / Object.keys(hasEssentials).length) * 100);

  return (
    <div className="wa-page">
      {/* Score header */}
      <div className="wa-score-card">
        <div className="wa-score-left">
          <div className="wa-score-num" style={{
            color: score >= 75 ? "var(--success)" : score >= 50 ? "var(--accent)" : "var(--danger)"
          }}>{score}</div>
          <div className="wa-score-label">Wardrobe Score</div>
          <div className="wa-score-sub">out of 100</div>
        </div>
        <div className="wa-score-bar-wrap">
          <div className="wa-score-bar">
            <div className="wa-score-fill" style={{
              width: `${score}%`,
              background: score >= 75 ? "var(--success)" : score >= 50 ? "var(--accent)" : "var(--danger)"
            }} />
          </div>
          <div className="wa-essentials">
            {Object.entries(hasEssentials).map(([key, val]) => (
              <div key={key} className={`wa-essential ${val ? "has" : "missing"}`}>
                {val ? "✓" : "✗"} {key}
              </div>
            ))}
          </div>
        </div>
        <div className="wa-stats-mini">
          <div className="wa-stat"><div className="wa-stat-num">{total}</div><div className="wa-stat-lbl">Total items</div></div>
          <div className="wa-stat"><div className="wa-stat-num">{cleanItems.length}</div><div className="wa-stat-lbl">Clean</div></div>
          <div className="wa-stat"><div className="wa-stat-num" style={{ color:"var(--accent)" }}>{laundryItems.length}</div><div className="wa-stat-lbl">In laundry</div></div>
        </div>
      </div>

      {/* Charts grid */}
      <div className="wa-charts-grid">
        <DonutChart data={catData} title="📦 By Category" />
        <DonutChart data={occData} title="🎯 By Occasion" colorMap={OCCASION_COLORS} />
        <DonutChart data={seasonData} title="🌤 By Season" colorMap={SEASON_COLORS} />
        <BarChart data={colorData} title="🎨 Top Colors" />
        <BarChart data={fabricData} title="🧵 Top Fabrics" />
      </div>

      {/* What's missing */}
      {gaps.length > 0 && (
        <div className="wa-gaps">
          <div className="wa-gaps-title">🛍️ What to add next</div>
          <div className="wa-gaps-sub">Based on a well-rounded wardrobe recommendation</div>
          <div className="wa-gaps-grid">
            {gaps.map(g => (
              <div key={g.name} className="wa-gap-card">
                <div className="wa-gap-icon">{g.icon}</div>
                <div className="wa-gap-name">{g.name}</div>
                <div className="wa-gap-nums">
                  <span className="wa-gap-have">{g.have} have</span>
                  <span className="wa-gap-sep">·</span>
                  <span className="wa-gap-need">{g.missing} more recommended</span>
                </div>
                <div className="wa-gap-bar">
                  <div className="wa-gap-fill" style={{ width: `${Math.min((g.have / g.need) * 100, 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {total === 0 && (
        <div className="wa-empty">
          <div style={{ fontSize: 48 }}>👗</div>
          <div style={{ fontSize: 18, fontWeight: 500, marginTop: 12 }}>Your wardrobe is empty</div>
          <div style={{ color: "var(--text2)", fontSize: 14, marginTop: 6 }}>Add clothes in the Wardrobe tab to see your analysis</div>
        </div>
      )}
    </div>
  );
}
