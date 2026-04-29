import { useState, useEffect, useRef, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { apiAIChat, apiGetItems } from "../api";
import Avatar from "./Avatar";
import "./AISuggestPanel.css";

const QUICK_PROMPTS = [
  "Casual outfit for today",
  "Suggest a formal look",
  "What should I wear to a party tonight?",
  "Outfit for hot weather",
];

export default function AISuggestPanel({ weather }) {
  const { token, user } = useContext(AuthContext);
  const [currentOutfit, setCurrentOutfit] = useState(null);
  const [wardrobeItems, setWardrobeItems] = useState([]);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: `Hi! I'm your personal AI stylist ✦\n\nTell me what occasion you're dressing for and I'll pick the perfect outfit from your wardrobe.\n\nWhat are you dressing for today?`,
      time: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [savingOutfit, setSavingOutfit] = useState(null);
  const [newMissingAlert, setNewMissingAlert] = useState(false);
  const marketplaceRef = useRef(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Fetch items on mount
  useEffect(() => {
    apiGetItems(token).then(items => {
      if (Array.isArray(items)) setWardrobeItems(items);
    });
  }, [token]);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;

    setInput("");
    setMessages(prev => [...prev, { role: "user", text: msg, time: new Date() }]);
    setLoading(true);

    const newHistory = [...history, { role: "user", content: msg }];

    try {
      const res = await apiAIChat(
        token, 
        msg, 
        weather?.temperature, 
        weather?.condition, 
        history
      );

      const aiMsg = {
        role: "assistant", 
        text: res.reply, 
        time: new Date(),
        outfit: res.outfit // Contains avatar_render, item_ids, etc.
      };

      setMessages(prev => [...prev, aiMsg]);
      
      // Immediately update the live preview avatar
      if (res.outfit) {
        setCurrentOutfit(res.outfit);
      }

      // 🛒 Marketplace alert trigger
      if (res.outfit?.missing_items?.length > 0) {
        setNewMissingAlert(true);
        setTimeout(() => {
          marketplaceRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 400);
        setTimeout(() => setNewMissingAlert(false), 5000);
      }

      setHistory([...newHistory, {
        role: "assistant",
        content: res.assistant_message?.content || res.reply
      }]);

    } catch (err) {
      setMessages(prev => [...prev, {
        role: "assistant", 
        error: true, 
        time: new Date(),
        text: "Sorry, I couldn't connect to the AI. Please check your backend configuration."
      }]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const saveOutfit = async (msgIndex, outfit) => {
    setSavingOutfit(msgIndex);
    try {
      const res = await fetch(`/api/outfits/save-ai-outfit?token=${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: outfit.outfit_name,
          item_ids: outfit.item_ids,
          occasion: "casual",
          season: "all",
          notes: outfit.style_tip || ""
        })
      });
      if (!res.ok) throw new Error("Save failed");
      setMessages(prev => prev.map((m, i) =>
        i === msgIndex ? { ...m, outfit: { ...m.outfit, saved: true } } : m
      ));
    } catch { 
      alert("Failed to save outfit."); 
    } finally { 
      setSavingOutfit(null); 
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { 
      e.preventDefault(); 
      send(); 
    }
  };

  const formatTime = (d) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const formatText = (text) => text.split("\n").map((line, i) => <span key={i}>{line}<br /></span>);

  return (
    <div className="ai-stylist-layout">

      {/* LEFT — Dynamic Avatar Preview */}
      <div className="tryon-side-panel">
        <div className="tryon-side-title">Live Preview</div>
        
        <div className="avatar-preview-wrapper">
          <Avatar 
            user={user} 
            outfit={currentOutfit} 
            wardrobeItems={wardrobeItems} 
          />
        </div>

        {currentOutfit ? (
          <div className="tryon-side-outfit">
            <div className="tryon-side-outfit-label">Currently Wearing</div>
            <div className="tryon-side-outfit-name">✦ {currentOutfit.outfit_name}</div>
            <div className="tryon-side-thumbs">
              {wardrobeItems
                .filter(i => currentOutfit.item_ids?.includes(i.id))
                .slice(0, 4)
                .map(item => (
                  <div key={item.id} className="mini-item-chip" title={item.name}>
                     <img src={item.image_url} alt={item.name} className="tryon-side-thumb" />
                  </div>
                ))}
            </div>
          </div>
        ) : (
          <div className="tryon-side-empty">
            <div className="tryon-side-empty-icon">👕</div>
            <div className="tryon-side-empty-text">
              Ask for a suggestion to see the avatar dress up
            </div>
          </div>
        )}
      </div>

      {/* RIGHT — Chat */}
      <div className="ai-chat-wrapper">
        <div className="ai-chat-header">
          <div className="ai-avatar">✦</div>
          <div className="ai-header-info">
            <div className="ai-header-name">SmartWear Stylist</div>
            <div className="ai-header-sub">
              <span className="ai-online-dot" />
              {wardrobeItems.filter(i => !i.in_laundry).length} items available
            </div>
          </div>
          {weather && (
            <div className="ai-weather-badge">🌤 {weather.temperature}°C · {weather.condition}</div>
          )}
          {newMissingAlert && (
            <div className="ai-market-alert">
              🛒 <span>Shop suggestions ready</span>
            </div>
          )}
        </div>

        <div className="ai-messages">
          {messages.map((msg, i) => (
            <div key={i} className={`ai-msg-row ${msg.role}`}>
              {msg.role === "assistant" && <div className="ai-bubble-avatar">✦</div>}
              <div className={`ai-bubble ${msg.role} ${msg.error ? "error" : ""}`}>
                <div className="ai-bubble-text">{formatText(msg.text)}</div>

                {/* Inside the messages.map loop, within the ai-outfit-card div */}
{msg.outfit && (
  <div className="ai-outfit-card">
    <div className="ai-outfit-label">✦ Suggestion</div>
    <div className="ai-outfit-name">{msg.outfit.outfit_name}</div>
    {msg.outfit.style_tip && <div className="ai-outfit-tip">💡 {msg.outfit.style_tip}</div>}

    {/* MARKETPLACE SECTION */}
    {msg.outfit.missing_items && msg.outfit.missing_items.length > 0 && (
      <div className="ai-marketplace-section market-animate" ref={marketplaceRef}>
        <div className="marketplace-title">🛒 Complete the Look</div>
        <div className="marketplace-subtitle">These items would complete your outfit — shop them now</div>
        {msg.outfit.missing_items.map((item, idx) => (
          <div key={idx} className="marketplace-item">
            <div className="marketplace-item-info">
              <span className="marketplace-item-name">{item.name}</span>
              <span className="marketplace-item-reason">Needed for this look</span>
            </div>
            <div className="marketplace-btns">
              <a href={`https://www.amazon.in/s?k=${encodeURIComponent(item.search_query)}`} target="_blank" rel="noreferrer" className="shop-link amzn">Amazon</a>
              <a href={`https://www.flipkart.com/search?q=${encodeURIComponent(item.search_query)}`} target="_blank" rel="noreferrer" className="shop-link fkrt">Flipkart</a>
            </div>
          </div>
        ))}
      </div>
    )}

    <div className="ai-outfit-actions">
      {msg.outfit.saved ? (
        <span className="outfit-saved-badge">✔ Saved to Outfits</span>
      ) : (
        <button
          className="save-outfit-btn"
          disabled={savingOutfit === i}
          onClick={() => saveOutfit(i, msg.outfit)}
        >
          {savingOutfit === i ? "Saving…" : "💾 Save Outfit"}
        </button>
      )}
    </div>
  </div>
)}
                <div className="ai-bubble-time">{formatTime(msg.time)}</div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="ai-msg-row assistant">
              <div className="ai-bubble-avatar">✦</div>
              <div className="ai-bubble assistant thinking">
                <span className="thinking-dot" />
                <span className="thinking-dot" />
                <span className="thinking-dot" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {messages.length <= 1 && (
          <div className="ai-quick-prompts">
            {QUICK_PROMPTS.map(q => (
              <button key={q} className="quick-prompt-btn" onClick={() => send(q)}>{q}</button>
            ))}
          </div>
        )}

        <div className="ai-input-area">
          <textarea 
            ref={inputRef} 
            className="ai-input"
            placeholder="Ask your stylist anything..."
            value={input} 
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey} 
            rows={1} 
            disabled={loading} 
          />
          <button className="ai-send-btn" onClick={() => send()}
            disabled={loading || !input.trim()}>➤</button>
        </div>
      </div>
    </div>
  );
}
