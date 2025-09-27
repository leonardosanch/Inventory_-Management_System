# app/core/config.py

import os
import secrets
from pathlib import Path
from typing import List  # ← AGREGAR ESTE IMPORT
from dotenv import load_dotenv

# Cargar variables de entorno desde .env
BASE_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(BASE_DIR / ".env")

SQLITE_DB_PATH = BASE_DIR / "inventory.db"
SQLALCHEMY_DATABASE_URL = f"sqlite:///{SQLITE_DB_PATH}"


class Settings:
    PROJECT_NAME: str = "Inventory Management System"
    DATABASE_URL: str = SQLALCHEMY_DATABASE_URL
    SECRET_KEY: str = os.getenv("SECRET_KEY") or secrets.token_urlsafe(32)
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(
        os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30")
    )
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",  # Vite default port
        "http://127.0.0.1:5173",
        "http://localhost:3000",  # React alternative port
        "http://127.0.0.1:3000",
    ]


settings = Settings()
