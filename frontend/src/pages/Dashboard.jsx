import { useState, useContext, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import WardrobeView from "../components/WardrobeView";
import OutfitsView from "../components/OutfitsView";
import AISuggestPanel from "../components/AISuggestPanel";
import WeatherWidget from "../components/WeatherWidget";
import WardrobeAnalysis from "./WardrobeAnalysis";
import SmartPacking from "./SmartPacking";
import HowItWorks from "./HowItWorks";
import Profile from "./Profile";
import { apiGetWeather } from "../api";
import "./Dashboard.css";

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("wardrobe");
  const [weather, setWeather] = useState(null);
  const [headerWeatherOverride, setHeaderWeatherOverride] = useState(null);

  useEffect(() => {
    const city = user?.location || "Chennai";
    apiGetWeather(city).then(setWeather).catch(() => {});
  }, [user]);

  useEffect(() => {
    if (activeTab !== "packing") {
      setHeaderWeatherOverride(null);
    }
  }, [activeTab]);

  const titles = {
    wardrobe:   "My Wardrobe",
    outfits:    "My Outfits",
    suggest:    "AI Stylist",
    packing:    "Smart Packing",
    analysis:   "Wardrobe Analysis",
    howitworks: "How It Works",
    profile:    "My Profile",
  };

  const subs = {
    wardrobe:   "Manage your clothing collection",
    outfits:    "Browse and create outfits",
    suggest:    "Chat with your AI personal stylist",
    packing:    "Plan a travel capsule wardrobe with AI",
    analysis:   "Understand your wardrobe at a glance",
    howitworks: "Learn how SmartWear's AI logic works",
    profile:    "Update your personal details and style preferences",
  };

  return (
    <div className="dashboard">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">{titles[activeTab]}</h1>
            <p className="dashboard-sub">{subs[activeTab]}</p>
          </div>
          <WeatherWidget weatherData={headerWeatherOverride || weather} />
        </div>
        <div className="dashboard-content">
          {activeTab === "wardrobe"    && <WardrobeView />}
          {activeTab === "outfits"     && <OutfitsView />}
          {activeTab === "suggest"     && <AISuggestPanel weather={weather} />}
          {activeTab === "packing"     && <SmartPacking onWeatherContextChange={setHeaderWeatherOverride} />}
          {activeTab === "analysis"    && <WardrobeAnalysis />}
          {activeTab === "howitworks" && <HowItWorks />}
          {activeTab === "profile"     && <Profile />}

        </div>
      </main>
    </div>
  );
}
