import "./WeatherWidget.css";

export default function WeatherWidget({ weatherData }) {
  if (!weatherData) return null;
  return (
    <div className="weather-widget">
      <img src={`https://openweathermap.org/img/wn/${weatherData.icon}.png`}
        alt={weatherData.condition} className="weather-icon" />
      <div className="weather-info">
        <div className="weather-temp">{weatherData.temperature}°C</div>
        <div className="weather-detail">{weatherData.city} · {weatherData.condition}</div>
      </div>
    </div>
  );
}
