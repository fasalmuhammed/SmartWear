import { useState, useContext, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import WardrobeView from "../components/WardrobeView";
import OutfitsView from "../components/OutfitsView";
import AISuggestPanel from "../components/AISuggestPanel";
import WeatherWidget from "../components/WeatherWidget";
import { apiGetWeather } from "../api";
import "./Dashboard.css";

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("wardrobe");
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    const city = user?.location || "Chennai";
    apiGetWeather(city).then(setWeather).catch(() => {});
  }, [user]);

  const titles = { wardrobe: "My Wardrobe", outfits: "My Outfits", suggest: "AI Stylist" };
  const subs = { wardrobe: "Manage your clothing collection", outfits: "Browse and create outfits", suggest: "Chat with your AI personal stylist" };

  return (
    <div className="dashboard">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">{titles[activeTab]}</h1>
            <p className="dashboard-sub">{subs[activeTab]}</p>
          </div>
          <WeatherWidget weatherData={weather} />
        </div>
        <div className="dashboard-content">
          {activeTab === "wardrobe" && <WardrobeView />}
          {activeTab === "outfits" && <OutfitsView />}
          {activeTab === "suggest" && <AISuggestPanel weather={weather} />}
        </div>
      </main>
    </div>
  );
}
