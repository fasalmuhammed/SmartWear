import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

# Updated imports: 'tryon' is removed to prevent ImportError
from routers import auth, wardrobe, outfits, weather
from database import Base, SessionLocal, engine
from models import Category

# Create database tables based on defined models
Base.metadata.create_all(bind=engine)


def seed_categories():
    default_categories = [
        (1, "Tops", "shirt"),
        (2, "Bottoms", "pants"),
        (3, "Shoes", "shoes"),
        (4, "Outerwear", "jacket"),
        (5, "Accessories", "watch"),
        (6, "Dresses", "dress"),
        (7, "Activewear", "sport"),
    ]

    db: Session = SessionLocal()
    try:
        existing = {category.id for category in db.query(Category).all()}
        missing = [
            Category(id=category_id, name=name, icon=icon)
            for category_id, name, icon in default_categories
            if category_id not in existing
        ]
        if missing:
            db.add_all(missing)
            db.commit()
    finally:
        db.close()


seed_categories()

app = FastAPI(
    title="SmartWear API",
    description="Intelligent Outfit Recommendation System Backend",
    version="2.0.0"
)

# CORS Configuration - Allows your React frontend (localhost:5173) to communicate with this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file setup for garment images
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Include active routers for the application logic
app.include_router(auth.router,     prefix="/api/auth",     tags=["Auth"])
app.include_router(wardrobe.router, prefix="/api/wardrobe", tags=["Wardrobe"])
app.include_router(outfits.router,  prefix="/api/outfits",  tags=["Outfits"])
app.include_router(weather.router,  prefix="/api/weather",  tags=["Weather"])

# Health check route
@app.get("/")
def root():
    return {
        "message": "SmartWear API v2 running",
        "status": "online",
        "features": ["Dynamic Avatar Preview", "AI Stylist Chat", "Weather Integration"]
    }
