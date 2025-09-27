# app/core/security.py

from datetime import datetime, timedelta, timezone
from typing import Optional
from jose import jwt
import hashlib
import os
from app.core.config import settings


def verify_password(plain_password: str, hashed_password: str) -> bool:
    # Use PBKDF2 with SHA256 for password verification
    salt, stored_hash = hashed_password.split('$')
    salt_bytes = bytes.fromhex(salt)
    computed_hash = hashlib.pbkdf2_hmac('sha256', plain_password.encode(), salt_bytes, 100000)
    return computed_hash.hex() == stored_hash


def get_password_hash(password: str) -> str:
    # Use PBKDF2 with SHA256 for secure password hashing
    salt = os.urandom(32)
    pwdhash = hashlib.pbkdf2_hmac('sha256', password.encode(), salt, 100000)
    return f"{salt.hex()}${pwdhash.hex()}"


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
