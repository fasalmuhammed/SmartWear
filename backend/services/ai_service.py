import os
import json
import re
from datetime import datetime

import httpx

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = "llama-3.3-70b-versatile"
WEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY", "")

if not WEATHER_API_KEY:
    print("[CRITICAL] OPENWEATHER_API_KEY is missing from environment variables.")

SIMPLE_REPLIES = {
    "greeting": "Hi! Tell me the occasion, weather, or vibe you want, and I'll suggest an outfit from your wardrobe.",
    "thanks": "Anytime. Tell me where you're going or the kind of look you want next.",
    "bye": "See you later. Come back when you want another outfit suggestion.",
}

FORMAL_KEYWORDS = {
    "formal", "office", "meeting", "interview", "presentation",
    "corporate", "business", "work", "boardroom", "client",
}

OCCASION_STYLE_GUIDE = """
- Occasion reference guide:
  - formal_office: white formal shirt, black formal pants, black leather shoes, silver watch, black belt, navy blazer; tags: professional, clean, minimal
  - business_meeting: light blue shirt, charcoal trousers, oxford shoes, tie, leather watch, black blazer; tags: formal, sharp
  - dj_party: graphic t-shirt, ripped jeans, sneakers, chain, cap, bracelet; tags: trendy, bold, streetwear
  - casual_outing: polo t-shirt, denim jeans, casual sneakers, watch; tags: simple, relaxed
  - college_day: hoodie, joggers, sports shoes, backpack, watch; tags: comfort, youth
  - wedding: sherwani, churidar, mojari, watch, brooch; tags: traditional, elegant
  - date_night: black shirt, slim fit jeans, chelsea boots, watch, perfume, leather jacket; tags: attractive, smart
  - gym: dry fit t-shirt, shorts, training shoes, fitness band; tags: active, sport
  - beach: floral shirt, shorts, flip flops, sunglasses, hat; tags: vacation, cool
  - winter_casual: sweater, jeans, boots, scarf, jacket; tags: warm, layered
"""


def is_formal_request(message: str) -> bool:
    text = message.strip().lower()
    return any(keyword in text for keyword in FORMAL_KEYWORDS)


def item_text(item: dict) -> str:
    return " ".join(
        str(item.get(field, "")).lower()
        for field in ("name", "category", "style", "fabric", "occasion")
    )


def is_button_up_shirt(item: dict) -> bool:
    text = item_text(item)
    if any(token in text for token in ("t-shirt", "tshirt", "tee", "polo", "hoodie", "sweatshirt")):
        return False
    shirt_signals = ("shirt", "button", "button-up", "dress shirt", "formal shirt", "oxford")
    formal_signals = ("formal", "work", "office", "smart", "tailored")
    return any(token in text for token in shirt_signals) and (
        any(token in text for token in formal_signals) or "button" in text or "oxford" in text
    )


def is_linen_pants(item: dict) -> bool:
    text = item_text(item)
    return "linen" in text and any(token in text for token in ("pant", "pants", "trouser", "trousers", "chino", "chinos"))


def is_formal_pants(item: dict) -> bool:
    text = item_text(item)
    if any(token in text for token in ("jean", "jogger", "short", "cargo", "track")):
        return False
    if is_linen_pants(item):
        return True
    formal_terms = ("trouser", "trousers", "slacks", "dress pant", "dress pants", "formal pant", "formal pants", "chino", "chinos")
    return any(token in text for token in formal_terms) or (
        any(token in text for token in ("pant", "pants", "bottom")) and any(token in text for token in ("formal", "office", "work", "tailored"))
    )


def is_formal_shoe(item: dict) -> bool:
    text = item_text(item)
    if any(token in text for token in ("sneaker", "trainer", "running", "sport", "flip flop", "slipper")):
        return False
    return any(token in text for token in ("formal", "loafer", "oxford", "derby", "brogue"))


def is_tie(item: dict) -> bool:
    text = item_text(item)
    return "tie" in text


def pick_formal_accessory(items: list[dict]) -> dict | None:
    priorities = ("watch", "belt", "bag")
    for keyword in priorities:
        for item in items:
            if keyword in item_text(item):
                return item
    return None


def ensure_missing_item(missing_items: list[dict], name: str, search_query: str) -> None:
    if any(item.get("name") == name for item in missing_items):
        return
    missing_items.append({"name": name, "search_query": search_query})


def build_formal_outfit(clean_wardrobe: list[dict], season_hint: str) -> dict:
    tops = [item for item in clean_wardrobe if is_button_up_shirt(item)]
    linen_bottoms = [item for item in clean_wardrobe if is_linen_pants(item)]
    formal_bottoms = [item for item in clean_wardrobe if is_formal_pants(item)]
    shoes = [item for item in clean_wardrobe if is_formal_shoe(item)]
    ties = [item for item in clean_wardrobe if is_tie(item)]
    tie = ties[0] if ties else None
    accessory = pick_formal_accessory(clean_wardrobe)

    chosen_top = tops[0] if tops else None
    chosen_bottom = linen_bottoms[0] if linen_bottoms else (formal_bottoms[0] if formal_bottoms else None)
    chosen_shoes = shoes[0] if shoes else None

    selected_items = [item for item in (chosen_top, chosen_bottom, chosen_shoes, tie, accessory) if item]
    item_ids = [item["id"] for item in selected_items]
    item_labels = [f"{item['name']} (ID: {item['id']})" for item in selected_items]

    missing_items = []
    if not chosen_top:
        missing_items.append(
            {"name": "Button-Up Shirt", "search_query": "men white light blue button up formal shirt office"}
        )
    if season_hint in {"hot summer", "warm"} and not linen_bottoms:
        missing_items.append(
            {"name": "Linen Formal Pants", "search_query": "men linen formal trousers office breathable slim fit"}
        )
    elif not chosen_bottom:
        missing_items.append(
            {"name": "Formal Trousers", "search_query": "men formal trousers tailored office slim fit"}
        )
    if not chosen_shoes:
        missing_items.append(
            {"name": "Black Formal Shoes", "search_query": "men black formal shoes oxford loafers office"}
        )
    if not tie:
        ensure_missing_item(
            missing_items,
            "Classic Solid Tie",
            "men formal solid tie navy black office interview",
        )

    accessory_type = "none"
    accessory_color = "none"
    if accessory:
        text = item_text(accessory)
        if "watch" in text:
            accessory_type = "watch"
        elif "cap" in text:
            accessory_type = "cap"
        elif "chain" in text:
            accessory_type = "chain"
        accessory_color = accessory.get("color", "unknown")

    outfit_name = "Formal Linen Office Look" if chosen_bottom and is_linen_pants(chosen_bottom) else "Sharp Formal Office Look"

    return {
        "outfit_name": outfit_name,
        "item_ids": item_ids,
        "item_labels": item_labels,
        "style_tip": "Tuck in the button-up shirt and keep the trousers neatly pressed for a polished formal finish.",
        "missing_items": missing_items,
        "avatar_render": {
            "top_type": "shirt" if chosen_top else "shirt",
            "top_color": chosen_top["color"] if chosen_top else "white",
            "bottom_type": "trousers" if chosen_bottom else "trousers",
            "bottom_color": chosen_bottom["color"] if chosen_bottom else "beige",
            "shoes_type": "loafers" if chosen_shoes and "loafer" in item_text(chosen_shoes) else "formal",
            "shoes_color": chosen_shoes["color"] if chosen_shoes else "black",
            "accessory_type": accessory_type,
            "accessory_color": accessory_color,
        },
    }


def build_formal_reply(outfit_data: dict) -> str:
    pieces = outfit_data.get("item_labels", [])
    missing = outfit_data.get("missing_items", [])

    if pieces:
        first_sentence = f"For this formal look, wear {', '.join(pieces)}."
    else:
        first_sentence = "For this formal look, start with a button-up shirt, formal or linen pants, and formal shoes."

    if missing:
        missing_names = ", ".join(item["name"] for item in missing)
        second_sentence = f"To complete it properly, add {missing_names} instead of swapping in casual pieces."
    else:
        second_sentence = outfit_data.get("style_tip", "Keep the look crisp, tucked, and well-ironed.")

    return f"{first_sentence} {second_sentence}"


def enforce_formal_tie(outfit_data: dict, clean_wardrobe: list[dict]) -> dict:
    chosen_ids = set(outfit_data.get("item_ids", []))
    chosen_items = [item for item in clean_wardrobe if item["id"] in chosen_ids]
    ties = [item for item in clean_wardrobe if is_tie(item)]
    tie_in_outfit = any(is_tie(item) for item in chosen_items)

    if tie_in_outfit:
        return outfit_data

    if ties:
        tie = ties[0]
        outfit_data.setdefault("item_ids", []).append(tie["id"])
        outfit_data.setdefault("item_labels", []).append(f"{tie['name']} (ID: {tie['id']})")
        return outfit_data

    missing_items = outfit_data.setdefault("missing_items", [])
    ensure_missing_item(
        missing_items,
        "Classic Solid Tie",
        "men formal solid tie navy black office interview",
    )
    return outfit_data

def classify_simple_message(message: str) -> str | None:
    text = message.strip().lower()

    if text in {"hi", "hello", "hey", "hii", "yo"}:
        return "greeting"
    if text in {"thanks", "thank you", "thx"}:
        return "thanks"
    if text in {"bye", "goodbye", "see you"}:
        return "bye"

    return None


def extract_json_object(text: str) -> dict:
    raw = text.strip()

    if raw.startswith("```"):
        raw = re.sub(r"^```(?:json)?\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", raw, re.DOTALL)
        if not match:
            raise
        return json.loads(match.group(0))



TIME_PATTERNS = {
    "morning": 7,
    "noon": 12,
    "afternoon": 14,
    "evening": 18,
    "night": 21,
    "midnight": 0,
    "breakfast": 8,
    "lunch": 13,
    "dinner": 20,
}

KNOWN_CITIES = [
    "manali", "ooty", "goa", "mumbai", "delhi", "bangalore",
    "chennai", "hyderabad", "puducherry", "kashmir", "srinagar",
    "gulmarg", "shimla", "leh", "ladakh", "kochi", "pune", "kolkata",
    "panaji", "pondicherry", "udhagamandalam",
]

CITY_ALIASES = {
    "kashmir": "Srinagar",
    "goa": "Panaji",
    "ooty": "Udhagamandalam",
    "puducherry": "Pondicherry",
    "ladakh": "Leh",
}


def resolve_city(city: str) -> str:
    return CITY_ALIASES.get(city.strip().lower(), city.strip().title())


async def fetch_weather(city: str, target_hour: int | None = None) -> dict | None:
    if not WEATHER_API_KEY:
        return None

    city = resolve_city(city)
    endpoint = "forecast" if target_hour is not None else "weather"
    params = {"q": city, "appid": WEATHER_API_KEY, "units": "metric"}

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                f"https://api.openweathermap.org/data/2.5/{endpoint}",
                params=params,
            )

        if resp.status_code != 200:
            print(f"[Weather API] Error {resp.status_code} for '{city}': {resp.text}")
            return None

        data = resp.json()
        if target_hour is not None:
            forecasts = data.get("list", [])
            if not forecasts:
                return None

            best = min(
                forecasts,
                key=lambda item: abs(datetime.fromtimestamp(item["dt"]).hour - target_hour),
            )
            return {
                "city": data["city"]["name"],
                "temp": round(best["main"]["temp"]),
                "condition": best["weather"][0]["main"],
                "description": best["weather"][0]["description"].title(),
                "time_label": datetime.fromtimestamp(best["dt"]).strftime("%I:%M %p"),
            }

        return {
            "city": data["name"],
            "temp": round(data["main"]["temp"]),
            "condition": data["weather"][0]["main"],
            "description": data["weather"][0]["description"].title(),
            "time_label": "now",
        }
    except Exception as exc:
        print(f"[Weather Exception] {exc}")
        return None


def extract_time(message: str):
    msg = message.lower()
    for keyword, hour in TIME_PATTERNS.items():
        if keyword in msg:
            return hour

    match = re.search(r"(\d{1,2})\s*(am|pm)", msg)
    if not match:
        return None

    hour = int(match.group(1))
    meridiem = match.group(2)
    if meridiem == "pm" and hour != 12:
        hour += 12
    elif meridiem == "am" and hour == 12:
        hour = 0
    return hour


def extract_city(message: str):
    text = message.lower().strip()

    for city in KNOWN_CITIES:
        if re.search(r"\b" + re.escape(city) + r"\b", text):
            return city.title()

    match = re.search(
        r"\b(?:in|at|visiting|going to|trip to)\s+([a-zA-Z]+(?:\s[a-zA-Z]+)?)\b",
        text,
    )
    if not match:
        return None

    candidate = match.group(1).strip()
    if len(candidate.split()) <= 2 and len(candidate) >= 3:
        return candidate.title()
    return None


async def chat_with_stylist(
    user_message: str,
    wardrobe: list,
    conversation_history: list,
    user_city: str = None,
) -> dict:
    simple_type = classify_simple_message(user_message)
    if simple_type:
        reply_text = SIMPLE_REPLIES[simple_type]
        return {
            "reply": reply_text,
            "outfit": None,
            "weather_fetched": None,
            "assistant_message": {"role": "assistant", "content": reply_text},
        }

    clean_wardrobe = [item for item in wardrobe if not item.get("in_laundry", False)]
    formal_request = is_formal_request(user_message)

    wardrobe_text = "\n".join(
        [
            f"ID:{item['id']} | {item['name']} | Cat:{item['category']} | Color:{item['color']} | "
            f"Style:{item.get('style', 'regular')} | Fabric:{item.get('fabric', '') or 'unknown'} | "
            f"Occasion:{item.get('occasion', '') or 'casual'}"
            for item in clean_wardrobe
        ]
    ) or "WARDROBE IS EMPTY"

    categories: dict[str, list] = {}
    for item in clean_wardrobe:
        category = str(item.get("category", "Other")).strip()
        categories.setdefault(category, []).append(item)

    def cat_summary(keys: list[str]) -> str:
        matches = []
        for key in keys:
            for category_name, items in categories.items():
                if key.lower() in category_name.lower():
                    matches.extend(items)
        if not matches:
            return "NONE"
        return ", ".join(f"ID:{item['id']}({item['name']}/{item['color']})" for item in matches)

    tops_summary = cat_summary(["top", "shirt", "tshirt", "t-shirt", "hoodie", "jacket", "sweater", "polo"])
    bottoms_summary = cat_summary(["bottom", "jeans", "trouser", "chino", "shorts", "pant"])
    shoes_summary = cat_summary(["shoe", "sneaker", "footwear", "boot", "loafer", "sandal"])
    accessories_summary = cat_summary(["accessory", "watch", "cap", "chain", "belt", "bag"])

    target_hour = extract_time(user_message)
    mentioned_city = extract_city(user_message)
    city_to_fetch = mentioned_city or user_city
    fetched_weather = await fetch_weather(city_to_fetch, target_hour) if city_to_fetch else None

    if fetched_weather:
        weather_ctx = f"{fetched_weather['city']}: {fetched_weather['temp']}C, {fetched_weather['condition']}"
        temp = fetched_weather["temp"]
        if temp >= 30:
            season_hint = "hot summer"
        elif temp >= 22:
            season_hint = "warm"
        elif temp >= 15:
            season_hint = "mild"
        elif temp >= 8:
            season_hint = "cool"
        else:
            season_hint = "cold winter"
    else:
        weather_ctx = "No weather data available."
        season_hint = "unknown"

    system_prompt = f"""You are the SmartWear AI Stylist. Build outfits only from the real wardrobe items below.

AVAILABLE WARDROBE:
{wardrobe_text}

CATEGORY SUMMARY:
- Tops: {tops_summary}
- Bottoms: {bottoms_summary}
- Shoes: {shoes_summary}
- Accessories: {accessories_summary}

WEATHER:
- Context: {weather_ctx}
- Season hint: {season_hint}

STYLE GUIDE:
{OCCASION_STYLE_GUIDE}

Rules:
- Use only real wardrobe item IDs from the list above.
- Never invent clothing that is not in the wardrobe.
- Every outfit should include a top, a bottom, and shoes when available.
- In the natural-language reply, explicitly list every selected item using this format: `Item Name (ID: 12)`.
- Never describe a chosen item without also giving its ID in the reply text.
- The avatar_render fields must exactly match the chosen wardrobe items. If the top is a t-shirt, set top_type to "tshirt" and never "shirt".
- Use "shirt" only for button-up shirts, dress shirts, or formal shirts.
- Consider accessories as part of the final look whenever they improve the outfit.
- When a suitable accessory exists, include up to 1-2 real accessory item IDs in item_ids.
- Match accessories to the occasion:
  - formal/work: prefer watch, belt, or structured bag
  - casual: prefer cap, watch, or simple chain
  - party: prefer chain, watch, or statement accessory
  - sport: prefer cap or practical accessory only
- Do not force an accessory if nothing suitable exists in the wardrobe.
- If something important is missing, include it in missing_items with a realistic search_query.
- Trigger marketplace suggestions whenever a key finishing piece is missing for the requested look.
- Respect the weather and occasion in the user's request.
- STRICT FORMAL RULES:
  - For formal, office, meeting, interview, presentation, or corporate outfits, use only:
    - top_type: "shirt" and it must represent a button-up shirt or formal dress shirt
    - bottom_type: "trousers" or another formal-pants equivalent such as linen trousers
    - shoes_type: "formal" or "loafers"
  - Always prioritize button-up shirts for formal looks.
  - Always prioritize linen pants or formal trousers for formal looks.
  - Always include a tie for formal looks when one exists in the wardrobe.
  - If no tie exists in the wardrobe, always add Classic Solid Tie to missing_items.
  - Never use t-shirts, jeans, shorts, joggers, hoodies, caps, or sneakers for formal outfits.
  - If the wardrobe lacks a proper formal shirt or formal pants, add them to missing_items instead of improvising with casual items.
  - In hot or warm weather, prefer linen pants when available and recommend Linen Formal Pants in missing_items when they are missing.
  - For interview, business, presentation, wedding guest, or very polished formal looks, a blazer is strongly preferred when weather allows.
  - If no suitable tie exists in the wardrobe, add:
    {{"name": "Classic Solid Tie", "search_query": "men formal solid tie navy black office interview"}} to missing_items.
  - If formal shoes are missing, add:
    {{"name": "Black Formal Shoes", "search_query": "men black formal shoes oxford loafers office"}} to missing_items.
  - If a blazer is needed for the requested formal look and missing, add:
    {{"name": "Navy Blazer", "search_query": "men navy blazer formal office slim fit"}} to missing_items.
- Keep the reply to 2-3 sentences before the JSON block.
- The first sentence should clearly name the chosen outfit pieces with their IDs.

Always end with:
OUTFIT_JSON:
{{
  "outfit_name": "Descriptive name",
  "item_ids": [1, 2, 3],
  "item_labels": ["Pink Button-Up Shirt (ID: 4)", "Black Trousers (ID: 9)"],
  "style_tip": "One specific actionable tip.",
  "missing_items": [
    {{"name": "Item Name", "search_query": "specific shopping search"}}
  ],
  "avatar_render": {{
    "top_type": "tshirt|shirt|hoodie|jacket",
    "top_color": "exact color from the chosen top",
    "bottom_type": "jeans|trousers|chinos|shorts",
    "bottom_color": "exact color",
    "shoes_type": "sneakers|formal|loafers|boots",
    "shoes_color": "exact color",
    "accessory_type": "watch|cap|chain|none",
    "accessory_color": "exact color or none"
  }}
}}
"""

    messages = [{"role": "system", "content": system_prompt}]
    for entry in conversation_history[-6:]:
        messages.append(
            {
                "role": "user" if entry["role"] == "user" else "assistant",
                "content": entry["content"],
            }
        )
    messages.append({"role": "user", "content": user_message})

    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post(
            GROQ_URL,
            headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
            json={"model": GROQ_MODEL, "messages": messages, "temperature": 0.1},
        )
        resp.raise_for_status()

    data = resp.json()
    full_content = data["choices"][0]["message"]["content"].strip()
    reply_text = full_content
    outfit_data = {}

    if "OUTFIT_JSON:" in full_content:
        reply_text, raw_json = full_content.split("OUTFIT_JSON:", 1)
        reply_text = reply_text.strip()
        try:
            outfit_data = json.loads(raw_json.strip())
            valid_ids = {item["id"] for item in clean_wardrobe}
            if "item_ids" in outfit_data:
                original_ids = outfit_data["item_ids"]
                filtered_ids = [item_id for item_id in original_ids if item_id in valid_ids]
                hallucinated_ids = [item_id for item_id in original_ids if item_id not in valid_ids]
                outfit_data["item_ids"] = filtered_ids
                if hallucinated_ids:
                    print(f"[Hallucination Guard] Removed fake IDs: {hallucinated_ids}")
        except Exception as exc:
            print(f"[JSON Parse Error] {exc}")

    if formal_request:
        chosen_items = [item for item in clean_wardrobe if item["id"] in outfit_data.get("item_ids", [])]
        formal_compliant = (
            any(is_button_up_shirt(item) for item in chosen_items)
            and any(is_formal_pants(item) for item in chosen_items)
            and any(is_formal_shoe(item) for item in chosen_items)
        )
        if not formal_compliant:
            outfit_data = build_formal_outfit(clean_wardrobe, season_hint)
        outfit_data = enforce_formal_tie(outfit_data, clean_wardrobe)
        reply_text = build_formal_reply(outfit_data)

    return {
        "reply": reply_text,
        "outfit": outfit_data,
        "weather_fetched": fetched_weather,
        "assistant_message": {"role": "assistant", "content": reply_text},
    }



async def get_3day_forecast(city: str):
    city = resolve_city(city)

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                "https://api.openweathermap.org/data/2.5/forecast",
                params={"q": city, "appid": WEATHER_API_KEY, "units": "metric"},
            )

        if resp.status_code != 200:
            print(f"[Forecast FAIL] {resp.status_code}: {resp.text}")
            return []

        data = resp.json()
        daily = {}
        for item in data.get("list", []):
            dt = datetime.fromtimestamp(item["dt"])
            if dt.hour == 12:
                daily[dt.date()] = {
                    "day_name": dt.strftime("%A"),
                    "date": str(dt.date()),
                    "temp": round(item["main"]["temp"]),
                    "desc": item["weather"][0]["description"].title(),
                }

        return list(daily.values())[:3]
    except Exception as exc:
        print(f"[Forecast ERROR] {exc}")
        return []


async def plan_packing(destination: str, days: int, wardrobe: list, forecast: list = None) -> dict:
    if not forecast:
        forecast = await get_3day_forecast(destination)

    if not forecast:
        return {"error": "Weather forecast unavailable for this destination."}

    clean_wardrobe = [item for item in wardrobe if not item.get("in_laundry", False)]
    wardrobe_text = "\n".join(
        [f"ID:{item['id']} | {item['name']} | {item['category']} | {item['color']}" for item in clean_wardrobe]
    )
    forecast_text = "\n".join(
        [f"{item.get('day_name', item.get('date', 'Day'))}: {item.get('temp', item.get('afternoon', {}).get('temp', '?'))}C, {item.get('desc', '')}" for item in forecast]
    )

    prompt = f"""Plan a {days}-day capsule wardrobe for {destination}.

FORECAST:
{forecast_text}

WARDROBE:
{wardrobe_text}

Rules:
- Reuse items across days to fit a carry-on.
- Match outfits to each day's weather.
- Apply color contrast and avoid same-color top and bottom.
- Include missing_items if essentials are absent.
- missing_items must be travel-useful and weather-aware, not generic filler.
- For rainy trips, recommend missing rain essentials such as:
  - Rain Jacket
  - Compact Umbrella
  - Water-Resistant Shoes
- For cool or cold trips, recommend missing warmth essentials such as:
  - Thermal Innerwear
  - Sweater or Fleece Layer
  - Warm Socks
- For sunny or hot trips, recommend missing travel essentials such as:
  - Cap or Hat
  - Sunglasses
  - Lightweight Overshirt
- If the trip involves mixed rain + cool weather, prioritize rain jacket and thermals.
- Only suggest a missing essential if it is not already represented in the wardrobe.
- Every missing item must include a marketplace-ready search_query.

Return only a JSON object with this structure:
{{
  "destination": "{destination}",
  "summary": "Brief packing summary",
  "days": [
    {{
      "day": 1,
      "outfit_name": "Name",
      "item_ids": [1, 2],
      "reasoning": "Why this works for the weather"
    }}
  ],
  "capsule_items": ["Item 1", "Item 2"],
  "missing_items": [
    {{"name": "Rain Jacket", "search_query": "packable waterproof rain jacket men travel"}},
    {{"name": "Thermal Innerwear", "search_query": "thermal innerwear men lightweight travel"}}
  ],
  "forecast": []
}}
"""

    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post(
            GROQ_URL,
            headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
            json={
                "model": GROQ_MODEL,
                "messages": [{"role": "system", "content": prompt}],
                "temperature": 0.2,
            },
        )
        resp.raise_for_status()

    content = resp.json()["choices"][0]["message"]["content"]
    result = extract_json_object(content)
    result["forecast"] = forecast
    return result
