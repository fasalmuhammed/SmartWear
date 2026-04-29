import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import "./Sidebar.css";

const tabs = [
  { id: "wardrobe", label: "Wardrobe" },
  { id: "outfits", label: "Outfits" },
  { id: "suggest", label: "AI Stylist" },
  { id: "packing", label: "Smart Packing" },
  { id: "analysis", label: "Analysis" },
  { id: "howitworks", label: "How It Works" },
  { id: "profile", label: "Profile" },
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
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`nav-item ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className={`nav-icon nav-icon-${tab.id}`} aria-hidden="true" />
            <span className="nav-label">{tab.label}</span>
            {tab.id === "suggest" && <span className="nav-badge">AI</span>}
            {tab.id === "packing" && <span className="nav-badge new">New</span>}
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
        <button className="btn btn-ghost sidebar-logout" onClick={logout}>
          Sign out
        </button>
      </div>
    </aside>
  );
}
