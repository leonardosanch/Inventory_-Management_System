#!/usr/bin/env python3
"""Create a test user manually"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.security import get_password_hash
from app.database.session import SessionLocal
from app.models.user import User

def create_test_user():
    db = SessionLocal()
    try:
        # Create test user
        username = "testuser"
        email = "test@example.com"
        password = "123456"

        hashed_password = get_password_hash(password)
        print(f"Generated hash: {hashed_password}")

        user = User(
            username=username,
            email=email,
            hashed_password=hashed_password
        )

        db.add(user)
        db.commit()
        db.refresh(user)

        print(f"✅ User created: {user.username} (ID: {user.id})")

    except Exception as e:
        print(f"❌ Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_test_user()