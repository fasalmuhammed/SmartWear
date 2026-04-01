from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, date
from models import SeasonEnum, OccasionEnum

class UserCreate(BaseModel):
    name: str; email: EmailStr; password: str; location: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr; password: str

class UserOut(BaseModel):
    id: int; name: str; email: str; location: Optional[str]
    class Config: from_attributes = True

class Token(BaseModel):
    access_token: str; token_type: str = "bearer"; user: UserOut

class ClothingItemCreate(BaseModel):
    name: str; category_id: int
    color: Optional[str] = None; fabric: Optional[str] = None; brand: Optional[str] = None
    season: SeasonEnum = SeasonEnum.all; occasion: OccasionEnum = OccasionEnum.casual
    image_url: Optional[str] = None; notes: Optional[str] = None; is_favorite: bool = False

class ClothingItemUpdate(ClothingItemCreate): pass

class ClothingItemOut(ClothingItemCreate):
    id: int; user_id: int; created_at: datetime
    class Config: from_attributes = True

class OutfitCreate(BaseModel):
    name: Optional[str] = None; occasion: OccasionEnum = OccasionEnum.casual
    season: SeasonEnum = SeasonEnum.all; item_ids: List[int]; notes: Optional[str] = None

class OutfitOut(BaseModel):
    id: int; name: Optional[str]; occasion: OccasionEnum; season: SeasonEnum
    ai_generated: bool; items: List[ClothingItemOut]; created_at: datetime
    class Config: from_attributes = True

class ChatHistoryItem(BaseModel):
    role: str; content: str

class AIChatMessage(BaseModel):
    message: str; weather_temp: Optional[int] = None
    weather_condition: Optional[str] = None; history: Optional[List[ChatHistoryItem]] = []
