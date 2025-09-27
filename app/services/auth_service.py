# app/services/auth_service.py

from sqlalchemy.orm import Session  # ← ¡Importación faltante!
from app.repositories import user_repo
from app.schemas.user import UserCreate
from app.core.security import verify_password


def authenticate_user(db: Session, username: str, password: str):
    user = user_repo.get_by_username(db, username)
    if not user or not verify_password(password, user.hashed_password):
        return False
    return user


def create_user(db: Session, user_in: UserCreate):
    if user_repo.get_by_username(db, user_in.username):
        raise ValueError("Username already registered")
    if user_repo.get_by_email(db, user_in.email):
        raise ValueError("Email already registered")

    return user_repo.create(db, obj_in=user_in)
