from fastapi import APIRouter, HTTPException, Query
import httpx, os
from datetime import datetime
from collections import defaultdict
from services.ai_service import resolve_city

router = APIRouter()
WEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY", "")

@router.get("/{city}")
async def get_weather(city: str):
    if not WEATHER_API_KEY:
        raise HTTPException(status_code=503, detail="Weather API key not configured")
    city = resolve_city(city)
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            "https://api.openweathermap.org/data/2.5/weather",
            params={"q": city, "appid": WEATHER_API_KEY, "units": "metric"}
        )
    if resp.status_code != 200:
        raise HTTPException(status_code=404, detail=f"City '{city}' not found")
    data = resp.json()
    return {
        "city": data["name"],
        "temperature": round(data["main"]["temp"]),
        "feels_like": round(data["main"]["feels_like"]),
        "condition": data["weather"][0]["description"].title(),
        "humidity": data["main"]["humidity"],
        "wind_speed": data["wind"]["speed"],
        "icon": data["weather"][0]["icon"]
    }

# --- NEW: MULTI-DAY FORECAST ENDPOINT ---
@router.get("/forecast-multi/{city}")
async def get_multi_day_forecast(city: str, days: int = Query(3, le=5)):
    """
    Fetches a multi-day forecast and organizes it into 
    Morning, Afternoon, and Evening slots per day.
    """
    if not WEATHER_API_KEY:
        raise HTTPException(status_code=503, detail="Weather API key not configured")
    city = resolve_city(city)
    
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            "https://api.openweathermap.org/data/2.5/forecast",
            params={"q": city, "appid": WEATHER_API_KEY, "units": "metric"}
        )
    
    if resp.status_code != 200:
        raise HTTPException(status_code=404, detail=f"City '{city}' not found")
    
    data = resp.json()
    forecast_list = data["list"]
    
    # Organize forecast items by date
    daily_data = defaultdict(list)
    for entry in forecast_list:
        dt = datetime.fromtimestamp(entry["dt"])
        date_str = dt.strftime("%Y-%m-%d")
        daily_data[date_str].append(entry)

    results = []
    # Process only the number of days requested
    sorted_dates = sorted(daily_data.keys())[:days]

    for date_key in sorted_dates:
        entries = daily_data[date_key]
        day_info = {
            "date": date_key,
            "day_name": datetime.strptime(date_key, "%Y-%m-%d").strftime("%A"),
            "morning": None,
            "afternoon": None,
            "evening": None
        }

        for e in entries:
            hour = datetime.fromtimestamp(e["dt"]).hour
            weather_summary = {
                "temp": round(e["main"]["temp"]),
                "condition": e["weather"][0]["main"],
                "desc": e["weather"][0]["description"].title()
            }
            
            # Map time blocks (Approx: 9AM, 3PM, 9PM)
            if 6 <= hour < 12: day_info["morning"] = weather_summary
            elif 12 <= hour < 18: day_info["afternoon"] = weather_summary
            elif 18 <= hour <= 23: day_info["evening"] = weather_summary

        # Fill in gaps if a specific time block is missing for today
        if not day_info["afternoon"]: day_info["afternoon"] = day_info["morning"] or weather_summary
        
        results.append(day_info)

    return {
        "city": data["city"]["name"],
        "forecast": results
    }

@router.get("/forecast/{city}")
async def get_forecast(city: str, target_hour: int = None):
    # (Kept original single forecast endpoint for backward compatibility)
    if not WEATHER_API_KEY:
        raise HTTPException(status_code=503, detail="Weather API key not configured")
    city = resolve_city(city)
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            "https://api.openweathermap.org/data/2.5/forecast",
            params={"q": city, "appid": WEATHER_API_KEY, "units": "metric", "cnt": 8}
        )
    if resp.status_code != 200:
        raise HTTPException(status_code=404, detail=f"City '{city}' not found")
    data = resp.json()
    forecasts = data["list"]

    if target_hour is not None:
        best = min(forecasts, key=lambda f: abs(
            datetime.fromtimestamp(f["dt"]).hour - target_hour
        ))
    else:
        best = forecasts[0]

    dt = datetime.fromtimestamp(best["dt"])
    return {
        "city": data["city"]["name"],
        "temperature": round(best["main"]["temp"]),
        "feels_like": round(best["main"]["feels_like"]),
        "condition": best["weather"][0]["description"].title(),
        "humidity": best["main"]["humidity"],
        "wind_speed": best["wind"]["speed"],
        "icon": best["weather"][0]["icon"],
        "forecast_time": dt.strftime("%I:%M %p"),
        "forecast_date": dt.strftime("%A, %b %d")
    }
