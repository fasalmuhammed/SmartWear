from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import User
from schemas import UserCreate, UserLogin, Token, UserOut, UserProfileUpdate
import bcrypt, jwt, os
from datetime import datetime, timedelta

router = APIRouter()
SECRET_KEY = os.getenv("SECRET_KEY", "smartwear-secret-key")
ALGORITHM = "HS256"

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())

def create_token(user_id: int) -> str:
    payload = {"sub": str(user_id), "exp": datetime.utcnow() + timedelta(days=7)}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(token: str, db: Session = Depends(get_db)) -> User:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user = db.query(User).filter(User.id == int(payload["sub"])).first()
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")

@router.post("/register", response_model=Token)
def register(data: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(name=data.name, email=data.email,
                hashed_password=hash_password(data.password), location=data.location)
    db.add(user); db.commit(); db.refresh(user)
    return Token(access_token=create_token(user.id), user=UserOut.from_orm(user))

@router.post("/login", response_model=Token)
def login(data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return Token(access_token=create_token(user.id), user=UserOut.from_orm(user))

@router.get("/me", response_model=UserOut)
def me(token: str, db: Session = Depends(get_db)):
    return get_current_user(token, db)

@router.put("/profile", response_model=UserOut)
def update_profile(token: str, data: UserProfileUpdate, db: Session = Depends(get_db)):
    user = get_current_user(token, db)
    if data.name is not None: user.name = data.name
    if data.location is not None: user.location = data.location
    if data.gender is not None: user.gender = data.gender
    if data.skin_tone is not None: user.skin_tone = data.skin_tone
    if data.body_type is not None: user.body_type = data.body_type
    db.commit(); db.refresh(user)
    return user
