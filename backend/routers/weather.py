from fastapi import APIRouter, HTTPException
import httpx, os

router = APIRouter()
WEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY", "")

@router.get("/{city}")
async def get_weather(city: str):
    if not WEATHER_API_KEY:
        raise HTTPException(status_code=503, detail="Weather API key not configured")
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
