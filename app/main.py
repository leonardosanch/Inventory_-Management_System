# app/main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.database.session import Base, engine
from app.models import User, Product
from app.api.v1 import api_router
from app.core.config import settings
import os

# Crear tablas (solo para desarrollo)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    description="Sistema completo de gestión de inventario con autenticación JWT",
)

# 🔥 CONFIGURACIÓN CORS PARA REACT
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# ✅ Incluir las rutas de la API
app.include_router(api_router, prefix="/api/v1")

# 📁 Servir archivos estáticos para imágenes de productos
uploads_dir = "uploads"
if not os.path.exists(uploads_dir):
    os.makedirs(uploads_dir)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


@app.get("/")
def read_root():
    return {"message": "Welcome to the Inventory Management System!"}
