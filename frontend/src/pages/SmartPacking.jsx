import { useState, useContext, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { apiPackMyBag, apiGetItems, apiGetWeather } from "../api";
import "./SmartPacking.css";

export default function SmartPacking({ onWeatherContextChange }) {
  const { token } = useContext(AuthContext);
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState(3);
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null);
  const [wardrobe, setWardrobe] = useState([]);

  useEffect(() => {
    apiGetItems(token).then(setWardrobe);
  }, [token]);

  useEffect(() => {
    return () => onWeatherContextChange?.(null);
  }, [onWeatherContextChange]);

  const handlePlanTrip = async () => {
    if (!destination) return alert("Please enter a destination");
    setLoading(true);
    try {
      const city = destination.trim();
      const [res, destinationWeather] = await Promise.all([
        apiPackMyBag(token, city, days),
        apiGetWeather(city).catch(() => null),
      ]);
      setPlan(res);
      onWeatherContextChange?.(destinationWeather);
    } catch (err) {
      console.error("Packing error:", err);
      alert(err.message || "Failed to generate packing plan.");
    } finally {
      setLoading(false);
    }
  };

  const packedItemIds = [...new Set((plan?.days || []).flatMap(day => day.item_ids || []))];
  const packedWardrobeItems = packedItemIds
    .map(id => wardrobe.find(item => item.id === id))
    .filter(Boolean);
  const checklistItems = packedWardrobeItems.length > 0
    ? packedWardrobeItems.map(item => item.name)
    : [...new Set(plan?.capsule_items || [])];
  const carryOnTarget = 8;
  const usedSlots = checklistItems.length;
  const progressWidth = Math.min((usedSlots / carryOnTarget) * 100, 100);
  const packingStatus = usedSlots <= carryOnTarget
    ? `Space Used: ${usedSlots} / ${carryOnTarget} items (Carry-on Friendly)`
    : `Space Used: ${usedSlots} items (Over carry-on target of ${carryOnTarget})`;

  return (
    <div className="packing-container">
      <header className="packing-header">
        <div className="header-text">
          <h1>Smart Packing 🧳</h1>
          <p>Plan your capsule wardrobe for your next adventure.</p>
        </div>
      </header>

      <section className="packing-controls">
        <div className="input-group">
          <label>Destination</label>
          <input 
            type="text" 
            placeholder="e.g. Goa, Mumbai, Ooty" 
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
        </div>
        <div className="input-group">
          <label>Duration (Days)</label>
          <select value={days} onChange={(e) => setDays(e.target.value)}>
            {[1, 2, 3, 4, 5].map(d => <option key={d} value={d}>{d} Days</option>)}
          </select>
        </div>
        <button className="plan-btn" onClick={handlePlanTrip} disabled={loading}>
          {loading ? "Analyzing Wardrobe..." : "Generate Packing List"}
        </button>
      </section>

      {plan && (
        <div className="packing-results animate-fade-in">
          <div className="forecast-banner">
            <h3>Forecast for {plan.destination || destination}</h3>
            <div className="forecast-grid">
              {(plan.forecast || []).map((f, i) => (
                <div key={i} className="forecast-item">
                  <span className="f-date">{f.day_name}</span>
                  <span className="f-temp">{f.afternoon?.temp ?? f.temp ?? "--"}°C</span>
                  <span className="f-cond">{f.afternoon?.condition ?? f.desc ?? "Unknown"}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="packing-grid">
            <div className="outfit-timeline">
              <h3>Day-by-Day Plan</h3>
              {plan.days.map((d, i) => (
                <div key={i} className="day-card">
                  <div className="day-number">Day {i + 1}</div>
                  <div className="day-details">
                    <h4>{d.outfit_name}</h4>
                    <p>{d.reasoning}</p>
                    <div className="day-items">
                      {wardrobe
                        .filter(item => d.item_ids.includes(item.id))
                        .map(item => (
                          <img key={item.id} src={item.image_url} alt={item.name} title={item.name} />
                        ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="capsule-summary">
              <h3>Packing Checklist</h3>
              <ul className="checklist">
                {checklistItems.map((item, i) => (
                  <li key={i} className="check-item">
                    <input type="checkbox" id={`item-${i}`} />
                    <label htmlFor={`item-${i}`}>{item}</label>
                  </li>
                ))}
              </ul>
              <div className="carry-on-status">
                <div className="status-bar">
                  <div className={`fill ${usedSlots > carryOnTarget ? "overflow" : ""}`} style={{ width: `${progressWidth}%` }} />
                </div>
                <p>{packingStatus}</p>
              </div>

              {Array.isArray(plan.missing_items) && plan.missing_items.length > 0 && (
                <div className="packing-marketplace">
                  <h4>Missing Travel Essentials</h4>
                  <p className="packing-marketplace-sub">
                    These items are recommended for this trip based on the forecast and your current wardrobe.
                  </p>
                  <div className="packing-marketplace-list">
                    {plan.missing_items.map((item, i) => {
                      const name = typeof item === "string" ? item : item.name;
                      const searchQuery = typeof item === "string" ? item : item.search_query;
                      return (
                        <div key={`${name}-${i}`} className="packing-market-item">
                          <div className="packing-market-item-info">
                            <div className="packing-market-item-name">{name}</div>
                            <div className="packing-market-item-reason">Suggested for this trip</div>
                          </div>
                          <div className="packing-market-links">
                            <a
                              href={`https://www.amazon.in/s?k=${encodeURIComponent(searchQuery)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="packing-shop-link amzn"
                            >
                              Amazon
                            </a>
                            <a
                              href={`https://www.flipkart.com/search?q=${encodeURIComponent(searchQuery)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="packing-shop-link fkrt"
                            >
                              Flipkart
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
