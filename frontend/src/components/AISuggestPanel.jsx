import { useState, useEffect, useRef, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { apiAIChat, apiGetItems } from "../api";
import "./AISuggestPanel.css";

const QUICK_PROMPTS = [
  "Casual outfit for today",
  "Suggest a formal look",
  "What should I wear to a party?",
  "Outfit for hot weather",
];

export default function AISuggestPanel({ weather }) {
  const { token } = useContext(AuthContext);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: `Hi! I'm your personal AI stylist ✦\n\nTell me what you need — for example:\n• "Suggest an outfit for a formal meeting tomorrow"\n• "It's ${weather?.temperature || 30}°C and sunny, what should I wear?"\n• "I need something casual for a weekend brunch"\n• "Give me a party look from my wardrobe"\n\nWhat are you dressing for today?`,
      time: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [wardrobeCount, setWardrobeCount] = useState(0);
  const [history, setHistory] = useState([]);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    apiGetItems(token).then(items => {
      if (Array.isArray(items)) setWardrobeCount(items.length);
    });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput("");
    setMessages(prev => [...prev, { role:"user", text:msg, time:new Date() }]);
    setLoading(true);
    const newHistory = [...history, { role:"user", content:msg }];
    try {
      const res = await apiAIChat(token, msg, weather?.temperature, weather?.condition,
        newHistory.slice(0, -1));
      const aiMsg = {
        role:"assistant", text:res.reply, time:new Date(),
        outfit: res.outfit_name ? {
          name:res.outfit_name, item_ids:res.item_ids,
          tip:res.style_tip, saved:res.saved_outfit
        } : null
      };
      setMessages(prev => [...prev, aiMsg]);
      if (res.assistant_message) {
        setHistory([...newHistory, { role: res.assistant_message.role === "model" ? "model" : "assistant", content: res.assistant_message.content }]);
      } else {
        setHistory([...newHistory, { role:"assistant", content:res.reply }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        role:"assistant", error:true, time:new Date(),
        text:"Sorry, I couldn't connect to the AI. Please check your GEMINI_API_KEY in the backend .env file."
      }]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const formatTime = (d) => d.toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" });

  const formatText = (text) => text.split("\n").map((line, i) => <span key={i}>{line}<br /></span>);

  return (
    <div className="ai-chat-wrapper">
      <div className="ai-chat-header">
        <div className="ai-avatar">✦</div>
        <div className="ai-header-info">
          <div className="ai-header-name">SmartWear Stylist</div>
          <div className="ai-header-sub">
            <span className="ai-online-dot" />
            {wardrobeCount} items in your wardrobe
          </div>
        </div>
        {weather && (
          <div className="ai-weather-badge">
            🌤 {weather.temperature}°C · {weather.condition}
          </div>
        )}
      </div>

      <div className="ai-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`ai-msg-row ${msg.role}`}>
            {msg.role === "assistant" && <div className="ai-bubble-avatar">✦</div>}
            <div className={`ai-bubble ${msg.role} ${msg.error ? "error" : ""}`}>
              <div className="ai-bubble-text">{formatText(msg.text)}</div>
              {msg.outfit && (
                <div className="ai-outfit-card">
                  <div className="ai-outfit-label">✦ Outfit suggestion</div>
                  <div className="ai-outfit-name">{msg.outfit.name}</div>
                  {msg.outfit.tip && <div className="ai-outfit-tip">💡 {msg.outfit.tip}</div>}
                  {msg.outfit.saved && (
                    <div className="ai-outfit-saved">✓ Saved to My Outfits as "{msg.outfit.saved.name}"</div>
                  )}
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
              <span className="thinking-label">Thinking...</span>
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
        <textarea ref={inputRef} className="ai-input" placeholder="Ask your stylist anything..."
          value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey}
          rows={1} disabled={loading} />
        <button className="ai-send-btn" onClick={() => send()} disabled={loading || !input.trim()}>➤</button>
      </div>
      <div className="ai-input-hint">Press Enter to send · Shift+Enter for new line</div>
    </div>
  );
}
