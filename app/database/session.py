# app/database/session.py

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings

# Crear el motor de SQLAlchemy
# Necesario para SQLite: conectar con check_same_thread=False
engine = create_engine(
    settings.DATABASE_URL, connect_args={"check_same_thread": False}  # Solo para SQLite
)

# Crear la fábrica de sesiones
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base declarativa para los modelos
Base = declarative_base()


# Dependencia para obtener la sesión de DB en endpoints
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
