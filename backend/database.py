import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

DEFAULT_MYSQL_URL = "mysql+pymysql://root:password@localhost/smartwear"
DEFAULT_SQLITE_URL = f"sqlite:///{(BASE_DIR / 'smartwear.db').as_posix()}"
DATABASE_URL = os.getenv("DATABASE_URL", DEFAULT_MYSQL_URL)


def _make_engine(url: str):
    connect_args = {"check_same_thread": False} if url.startswith("sqlite") else {}
    return create_engine(url, connect_args=connect_args)


def _select_engine():
    primary_engine = _make_engine(DATABASE_URL)
    try:
        with primary_engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return primary_engine, DATABASE_URL
    except SQLAlchemyError as exc:
        fallback_url = os.getenv("SQLITE_DATABASE_URL", DEFAULT_SQLITE_URL)
        print(f"[DB WARNING] Primary database unavailable: {exc}")
        print(f"[DB WARNING] Falling back to SQLite at {fallback_url}")
        fallback_engine = _make_engine(fallback_url)
        with fallback_engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return fallback_engine, fallback_url


engine, ACTIVE_DATABASE_URL = _select_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
