from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date

from database import get_db
from models import (
    Outfit, OutfitItem, ClothingItem,
    OutfitLog, OccasionEnum, SeasonEnum, User
)
# Ensure PackingRequest is added to your schemas.py
from schemas import OutfitCreate, OutfitOut, AIChatMessage, PackingRequest 
from routers.auth import get_current_user
# Import the new packing service
from services.ai_service import chat_with_stylist, plan_packing 
from routers.weather import get_multi_day_forecast
from starlette.exceptions import HTTPException as StarletteHTTPException

router = APIRouter()

# ---------- AUTH HELPER ----------
def require_auth(token: str, db: Session) -> User:
    return get_current_user(token, db)

# ---------- GET ALL OUTFITS ----------
@router.get("/", response_model=List[OutfitOut])
def get_outfits(token: str, db: Session = Depends(get_db)):
    user = require_auth(token, db)
    return db.query(Outfit).filter(Outfit.user_id == user.id).all()

# ---------- AI CHAT ----------
@router.post("/ai-chat")
async def ai_chat(token: str, data: AIChatMessage, db: Session = Depends(get_db)):
    user = require_auth(token, db)
    items = db.query(ClothingItem).filter(ClothingItem.user_id == user.id).all()
    
    if not items:
        return {"reply": "Your wardrobe is empty!", "outfit": None}

    wardrobe = [
        {"id": i.id, "name": i.name, "category": i.category.name if i.category else "Unknown",
         "color": i.color or "unknown", "style": i.style or "regular",
         "fabric": i.fabric or "", "occasion": i.occasion.value if i.occasion else "casual",
         "in_laundry": i.in_laundry or False}
        for i in items
    ]

    result = await chat_with_stylist(
        user_message=data.message, wardrobe=wardrobe,
        conversation_history=[{"role": h.role, "content": h.content} for h in (data.history or [])],
        user_city=user.location
    )

    return {
        "reply": result["reply"],
        "outfit": result.get("outfit"),
        "weather_fetched": result.get("weather_fetched"),
        "assistant_message": result.get("assistant_message")
    }

# ---------- NEW: SMART PACKING ENDPOINT ----------
@router.post("/pack-my-bag")
async def pack_my_bag(token: str, data: PackingRequest, db: Session = Depends(get_db)):
    """
    Fetches multi-day weather for a destination and calls the AI 
    to plan a capsule wardrobe from the user's clean items.
    """
    user = require_auth(token, db)
    
    # 1. Fetch wardrobe (excluding items in laundry)
    items = db.query(ClothingItem).filter(
        ClothingItem.user_id == user.id,
        ClothingItem.in_laundry == False
    ).all()
    
    if not items:
        raise HTTPException(status_code=400, detail="Your wardrobe is empty or all clothes are in laundry!")

    wardrobe_list = [
        {"id": i.id, "name": i.name, "category": i.category.name if i.category else "Unknown",
         "color": i.color or "unknown", "in_laundry": i.in_laundry}
        for i in items
    ]

    # 2. Get multi-day weather forecast
    try:
        weather_data = await get_multi_day_forecast(city=data.destination, days=data.days)
        forecast = weather_data["forecast"]
    except (HTTPException, StarletteHTTPException) as e:
        print(f"Weather Fetch Error for Packing: {e.detail}")
        raise HTTPException(status_code=e.status_code, detail=e.detail)
    except Exception as e:
        print(f"Weather Fetch Error for Packing: {e}")
        raise HTTPException(status_code=500, detail="Could not fetch weather for destination.")

    # 3. Call AI to plan the capsule wardrobe
    packing_plan = await plan_packing(
        destination=data.destination,
        days=data.days,
        wardrobe=wardrobe_list,
        forecast=forecast
    )

    return packing_plan

# ---------- SAVE AI OUTFIT ----------
@router.post("/save-ai-outfit", response_model=OutfitOut)
def save_ai_outfit(token: str, data: OutfitCreate, db: Session = Depends(get_db)):
    user = require_auth(token, db)

    outfit = Outfit(
        user_id=user.id,
        name=data.name,
        occasion=data.occasion,
        season=data.season,
        ai_generated=True,
        notes=data.notes
    )

    db.add(outfit)
    db.commit()
    db.refresh(outfit)

    for item_id in data.item_ids:
        item = db.query(ClothingItem).filter(
            ClothingItem.id == item_id,
            ClothingItem.user_id == user.id
        ).first()

        if item:
            db.add(OutfitItem(
                outfit_id=outfit.id,
                clothing_item_id=item_id
            ))

    db.commit()
    db.refresh(outfit)

    return outfit

# ---------- DELETE OUTFIT ----------
@router.delete("/{outfit_id}")
def delete_outfit(token: str, outfit_id: int, db: Session = Depends(get_db)):
    user = require_auth(token, db)

    outfit = db.query(Outfit).filter(
        Outfit.id == outfit_id,
        Outfit.user_id == user.id
    ).first()

    if not outfit:
        raise HTTPException(status_code=404, detail="Outfit not found")

    db.delete(outfit)
    db.commit()

    return {"message": "Deleted"}
