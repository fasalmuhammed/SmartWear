from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, date
from models import SeasonEnum, OccasionEnum, GenderEnum

class UserCreate(BaseModel):
    name: str; email: EmailStr; password: str; location: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr; password: str

class UserOut(BaseModel):
    id: int; name: str; email: str; location: Optional[str]
    gender: Optional[GenderEnum] = GenderEnum.neutral
    skin_tone: Optional[str] = "medium"
    body_type: Optional[str] = "average"
    class Config: from_attributes = True

class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[str] = None
    gender: Optional[GenderEnum] = None
    skin_tone: Optional[str] = None
    body_type: Optional[str] = None

class Token(BaseModel):
    access_token: str; token_type: str = "bearer"; user: UserOut

class ClothingItemCreate(BaseModel):
    name: str; category_id: int
    color: Optional[str] = None
    fabric: Optional[str] = None
    style: Optional[str] = "regular"        # Task 1
    brand: Optional[str] = None
    season: SeasonEnum = SeasonEnum.all
    occasion: OccasionEnum = OccasionEnum.casual
    image_url: Optional[str] = None
    notes: Optional[str] = None
    is_favorite: bool = False
    in_laundry: bool = False                # Task 3

class ClothingItemUpdate(ClothingItemCreate): pass

class ClothingItemOut(ClothingItemCreate):
    id: int; user_id: int; created_at: datetime
    class Config: from_attributes = True

class OutfitCreate(BaseModel):
    name: Optional[str] = None
    occasion: OccasionEnum = OccasionEnum.casual
    season: SeasonEnum = SeasonEnum.all
    item_ids: List[int]
    notes: Optional[str] = None

class OutfitOut(BaseModel):
    id: int; name: Optional[str]; occasion: OccasionEnum; season: SeasonEnum
    ai_generated: bool; items: List[ClothingItemOut]; created_at: datetime
    class Config: from_attributes = True

class ChatHistoryItem(BaseModel):
    role: str; content: str

class AIChatMessage(BaseModel):
    message: str
    weather_temp: Optional[int] = None
    weather_condition: Optional[str] = None
    history: Optional[List[ChatHistoryItem]] = []

# --- NEW: SMART PACKING SCHEMAS ---

class PackingRequest(BaseModel):
    destination: str
    days: int = 3

class PackingDayPlan(BaseModel):
    day: int
    outfit_name: str
    item_ids: List[int]
    reasoning: Optional[str] = None

class PackingResponse(BaseModel):
    destination: str
    summary: str
    days: List[PackingDayPlan]
    capsule_items: List[str]
    missing_items: List[str]
    # forecast is optional depending on if you want to pass raw weather back
    forecast: Optional[List[dict]] = None