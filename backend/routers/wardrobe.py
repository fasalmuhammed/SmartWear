from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
from models import ClothingItem, Category, User
from schemas import ClothingItemCreate, ClothingItemOut, ClothingItemUpdate
from routers.auth import get_current_user
import os, uuid, shutil

router = APIRouter()
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def require_auth(token: str, db: Session) -> User:
    return get_current_user(token, db)

@router.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    return db.query(Category).all()

@router.post("/upload-image")
async def upload_image(token: str, file: UploadFile = File(...), db: Session = Depends(get_db)):
    require_auth(token, db)
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in [".jpg", ".jpeg", ".png", ".webp", ".gif"]:
        raise HTTPException(status_code=400, detail="Only image files allowed")
    filename = f"{uuid.uuid4()}{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    with open(filepath, "wb") as f:
        shutil.copyfileobj(file.file, f)
    return {"url": f"http://localhost:8000/uploads/{filename}"}

@router.get("/items", response_model=List[ClothingItemOut])
def get_items(token: str, category_id: Optional[int] = None,
              show_laundry: Optional[bool] = None, db: Session = Depends(get_db)):
    user = require_auth(token, db)
    query = db.query(ClothingItem).filter(ClothingItem.user_id == user.id)
    if category_id:
        query = query.filter(ClothingItem.category_id == category_id)
    # show_laundry=True → only laundry, show_laundry=False → only clean, None → all
    if show_laundry is True:
        query = query.filter(ClothingItem.in_laundry == True)
    elif show_laundry is False:
        query = query.filter(ClothingItem.in_laundry == False)
    return query.all()

@router.post("/items", response_model=ClothingItemOut)
def add_item(token: str, data: ClothingItemCreate, db: Session = Depends(get_db)):
    user = require_auth(token, db)
    item = ClothingItem(**data.dict(), user_id=user.id)
    db.add(item); db.commit(); db.refresh(item)
    return item

@router.put("/items/{item_id}", response_model=ClothingItemOut)
def update_item(token: str, item_id: int, data: ClothingItemUpdate, db: Session = Depends(get_db)):
    user = require_auth(token, db)
    item = db.query(ClothingItem).filter(ClothingItem.id == item_id,
                                          ClothingItem.user_id == user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    for key, val in data.dict().items():
        setattr(item, key, val)
    db.commit(); db.refresh(item)
    return item

@router.delete("/items/{item_id}")
def delete_item(token: str, item_id: int, db: Session = Depends(get_db)):
    user = require_auth(token, db)
    item = db.query(ClothingItem).filter(ClothingItem.id == item_id,
                                          ClothingItem.user_id == user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item); db.commit()
    return {"message": "Deleted"}

@router.patch("/items/{item_id}/favorite")
def toggle_favorite(token: str, item_id: int, db: Session = Depends(get_db)):
    user = require_auth(token, db)
    item = db.query(ClothingItem).filter(ClothingItem.id == item_id,
                                          ClothingItem.user_id == user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    item.is_favorite = not item.is_favorite
    db.commit()
    return {"is_favorite": item.is_favorite}

# Task 3 — Toggle laundry
@router.patch("/items/{item_id}/laundry")
def toggle_laundry(token: str, item_id: int, db: Session = Depends(get_db)):
    user = require_auth(token, db)
    item = db.query(ClothingItem).filter(ClothingItem.id == item_id,
                                          ClothingItem.user_id == user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    item.in_laundry = not item.in_laundry
    db.commit()
    return {"in_laundry": item.in_laundry}
