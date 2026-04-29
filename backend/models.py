from sqlalchemy import Column, Integer, String, Boolean, Text, Date, Enum, ForeignKey, TIMESTAMP
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum

class SeasonEnum(str, enum.Enum):
    spring="spring"; summer="summer"; autumn="autumn"; winter="winter"; all="all"

class OccasionEnum(str, enum.Enum):
    casual="casual"; formal="formal"; sport="sport"; party="party"; work="work"

class GenderEnum(str, enum.Enum):
    male="male"; female="female"; neutral="neutral"

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    location = Column(String(100))
    gender = Column(Enum(GenderEnum), default=GenderEnum.neutral)
    skin_tone = Column(String(20), default="medium")
    body_type = Column(String(20), default="average")
    created_at = Column(TIMESTAMP, server_default=func.now())
    clothing_items = relationship("ClothingItem", back_populates="user", cascade="all, delete")
    outfits = relationship("Outfit", back_populates="user", cascade="all, delete")

class Category(Base):
    __tablename__ = "categories"
    id = Column(Integer, primary_key=True)
    name = Column(String(50), nullable=False)
    icon = Column(String(50))

class ClothingItem(Base):
    __tablename__ = "clothing_items"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(150), nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)
    color = Column(String(50))
    fabric = Column(String(100))
    style = Column(String(50), default="regular")   # Task 1 - clothing style
    brand = Column(String(100))
    season = Column(Enum(SeasonEnum), default=SeasonEnum.all)
    occasion = Column(Enum(OccasionEnum), default=OccasionEnum.casual)
    image_url = Column(Text)
    notes = Column(Text)
    is_favorite = Column(Boolean, default=False)
    in_laundry = Column(Boolean, default=False)     # Task 3 - laundry basket
    created_at = Column(TIMESTAMP, server_default=func.now())
    user = relationship("User", back_populates="clothing_items")
    category = relationship("Category")

class Outfit(Base):
    __tablename__ = "outfits"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(150))
    occasion = Column(Enum(OccasionEnum), default=OccasionEnum.casual)
    season = Column(Enum(SeasonEnum), default=SeasonEnum.all)
    ai_generated = Column(Boolean, default=False)
    weather_condition = Column(String(50))
    temperature_min = Column(Integer)
    temperature_max = Column(Integer)
    notes = Column(Text)
    created_at = Column(TIMESTAMP, server_default=func.now())
    user = relationship("User", back_populates="outfits")
    items = relationship("ClothingItem", secondary="outfit_items")

class OutfitItem(Base):
    __tablename__ = "outfit_items"
    id = Column(Integer, primary_key=True)
    outfit_id = Column(Integer, ForeignKey("outfits.id"), nullable=False)
    clothing_item_id = Column(Integer, ForeignKey("clothing_items.id"), nullable=False)

class OutfitLog(Base):
    __tablename__ = "outfit_logs"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    outfit_id = Column(Integer, ForeignKey("outfits.id"), nullable=False)
    worn_on = Column(Date, nullable=False)
    weather_temp = Column(Integer)
    weather_condition = Column(String(50))
    notes = Column(Text)
