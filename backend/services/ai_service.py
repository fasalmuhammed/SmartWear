import os, json, httpx

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent"

async def chat_with_stylist(
    user_message: str,
    wardrobe: list,
    conversation_history: list,
    weather_temp: int = None,
    weather_condition: str = None
) -> dict:
    wardrobe_summary = "\n".join([
        f"- ID:{item['id']} | {item['name']} | Type:{item['category']} | Color:{item['color']} | Fabric:{item['fabric'] or 'unknown'}"
        for item in wardrobe
    ])

    weather_ctx = ""
    if weather_temp is not None:
        weather_ctx = f"Current weather: {weather_temp}°C, {weather_condition or 'unknown conditions'}."

    system_prompt = f"""You are SmartWear AI Stylist — a friendly, expert personal fashion assistant.

The user's wardrobe:
{wardrobe_summary}

{weather_ctx}

Your rules:
- Suggest outfits ONLY using items from the wardrobe above (use their exact IDs)
- Use fabric type and color to decide what suits the weather and occasion — YOU decide, not the user
- Be warm, conversational and specific — mention item names and explain why they work together
- Hot weather → light fabrics (linen, cotton); Cold → heavier (wool, denim, layers)
- Casual request → cotton/denim/jersey; Formal → structured fabrics (wool, polyester blends, silk)
- Keep replies to 3-4 sentences max before the outfit JSON

When suggesting an outfit, always end your reply with this on its own line (no markdown):
OUTFIT_JSON:{{"outfit_name":"name here","item_ids":[1,2,3],"style_tip":"one practical tip"}}

If you are just chatting or asking a question and NOT suggesting an outfit, do NOT include OUTFIT_JSON."""

    contents = []
    for h in conversation_history:
        role = "user" if h["role"] == "user" else "model"
        contents.append({"role": role, "parts": [{"text": h["content"]}]})
    contents.append({"role": "user", "parts": [{"text": user_message}]})

    payload = {
        "system_instruction": {"parts": [{"text": system_prompt}]},
        "contents": contents,
        "generationConfig": {"temperature": 0.7, "maxOutputTokens": 600}
    }

    url = f"{GEMINI_URL}?key={GEMINI_API_KEY}"

    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post(url, headers={"Content-Type": "application/json"}, json=payload)
        resp.raise_for_status()
        data = resp.json()

    full_reply = data["candidates"][0]["content"]["parts"][0]["text"].strip()

    outfit_data = None
    reply_text = full_reply

    if "OUTFIT_JSON:" in full_reply:
        parts = full_reply.split("OUTFIT_JSON:")
        reply_text = parts[0].strip()
        try:
            outfit_data = json.loads(parts[1].strip())
        except Exception:
            outfit_data = None

    return {
        "reply": reply_text,
        "outfit_name": outfit_data.get("outfit_name") if outfit_data else None,
        "item_ids": outfit_data.get("item_ids") if outfit_data else None,
        "style_tip": outfit_data.get("style_tip") if outfit_data else None,
        "assistant_message": {"role": "model", "content": full_reply}
    }
