import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import "./Sidebar.css";

const tabs = [
  { id: "wardrobe", label: "Wardrobe", icon: "👕" },
  { id: "outfits", label: "Outfits", icon: "✨" },
  { id: "suggest", label: "AI Stylist", icon: "🤖" },
];

export default function Sidebar({ activeTab, setActiveTab }) {
  const { user, logout } = useContext(AuthContext);
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-mark">SW</span>
        <span className="brand-name">SmartWear</span>
      </div>
      <nav className="sidebar-nav">
        {tabs.map(tab => (
          <button key={tab.id}
            className={`nav-item ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}>
            <span className="nav-icon">{tab.icon}</span>
            <span className="nav-label">{tab.label}</span>
            {tab.id === "suggest" && <span className="nav-badge">AI</span>}
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-email">{user?.email}</div>
          </div>
        </div>
        <button className="btn btn-ghost sidebar-logout" onClick={logout}>Sign out</button>
      </div>
    </aside>
  );
}
