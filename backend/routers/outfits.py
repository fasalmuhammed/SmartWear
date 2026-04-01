from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import Outfit, OutfitItem, ClothingItem, OutfitLog, OccasionEnum, SeasonEnum, User
from schemas import OutfitCreate, OutfitOut, AIChatMessage
from routers.auth import get_current_user
from services.ai_service import chat_with_stylist
from datetime import date

router = APIRouter()

def require_auth(token: str, db: Session) -> User:
    return get_current_user(token, db)

@router.get("/", response_model=List[OutfitOut])
def get_outfits(token: str, db: Session = Depends(get_db)):
    user = require_auth(token, db)
    return db.query(Outfit).filter(Outfit.user_id == user.id).all()

@router.post("/", response_model=OutfitOut)
def create_outfit(token: str, data: OutfitCreate, db: Session = Depends(get_db)):
    user = require_auth(token, db)
    outfit = Outfit(
        user_id=user.id, name=data.name,
        occasion=data.occasion, season=data.season, notes=data.notes
    )
    db.add(outfit); db.commit(); db.refresh(outfit)
    for item_id in data.item_ids:
        item = db.query(ClothingItem).filter(
            ClothingItem.id == item_id, ClothingItem.user_id == user.id
        ).first()
        if item:
            db.add(OutfitItem(outfit_id=outfit.id, clothing_item_id=item_id))
    db.commit(); db.refresh(outfit)
    return outfit

@router.post("/ai-chat")
async def ai_chat(token: str, data: AIChatMessage, db: Session = Depends(get_db)):
    user = require_auth(token, db)
    items = db.query(ClothingItem).filter(ClothingItem.user_id == user.id).all()

    if not items:
        return {
            "reply": "Your wardrobe is empty! Go to the Wardrobe tab and add some clothes first, then come back to me 👗",
            "outfit_name": None, "item_ids": None, "style_tip": None,
            "saved_outfit": None, "assistant_message": None
        }

    wardrobe = [
        {
            "id": i.id, "name": i.name,
            "category": i.category.name if i.category else "Unknown",
            "color": i.color or "unknown",
            "fabric": i.fabric or "unknown"
        }
        for i in items
    ]

    history = [{"role": h.role, "content": h.content} for h in (data.history or [])]

    result = await chat_with_stylist(
        user_message=data.message,
        wardrobe=wardrobe,
        conversation_history=history,
        weather_temp=data.weather_temp,
        weather_condition=data.weather_condition
    )

    saved_outfit = None
    if result.get("item_ids") and result.get("outfit_name"):
        try:
            outfit = Outfit(
                user_id=user.id, name=result["outfit_name"],
                occasion=OccasionEnum.casual, season=SeasonEnum.all,
                ai_generated=True, weather_condition=data.weather_condition,
                temperature_min=data.weather_temp, temperature_max=data.weather_temp,
                notes=result.get("style_tip")
            )
            db.add(outfit); db.commit(); db.refresh(outfit)
            for item_id in result["item_ids"]:
                item = db.query(ClothingItem).filter(
                    ClothingItem.id == item_id, ClothingItem.user_id == user.id
                ).first()
                if item:
                    db.add(OutfitItem(outfit_id=outfit.id, clothing_item_id=item_id))
            db.commit()
            saved_outfit = {"id": outfit.id, "name": outfit.name}
        except Exception as e:
            print(f"Outfit save error: {e}")

    return {
        "reply": result["reply"],
        "outfit_name": result.get("outfit_name"),
        "item_ids": result.get("item_ids"),
        "style_tip": result.get("style_tip"),
        "saved_outfit": saved_outfit,
        "assistant_message": result.get("assistant_message")
    }

@router.delete("/{outfit_id}")
def delete_outfit(token: str, outfit_id: int, db: Session = Depends(get_db)):
    user = require_auth(token, db)
    outfit = db.query(Outfit).filter(Outfit.id == outfit_id, Outfit.user_id == user.id).first()
    if not outfit:
        raise HTTPException(status_code=404, detail="Outfit not found")
    db.delete(outfit); db.commit()
    return {"message": "Deleted"}

@router.post("/{outfit_id}/log")
def log_outfit(token: str, outfit_id: int, weather_temp: int = None,
               weather_condition: str = None, db: Session = Depends(get_db)):
    user = require_auth(token, db)
    outfit = db.query(Outfit).filter(Outfit.id == outfit_id, Outfit.user_id == user.id).first()
    if not outfit:
        raise HTTPException(status_code=404, detail="Outfit not found")
    log = OutfitLog(user_id=user.id, outfit_id=outfit_id, worn_on=date.today(),
                    weather_temp=weather_temp, weather_condition=weather_condition)
    db.add(log); db.commit()
    return {"message": "Logged"}
