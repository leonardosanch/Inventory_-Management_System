"""Test configuration and fixtures."""

import pytest
import tempfile
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from fastapi.testclient import TestClient

from app.main import app
from app.database.session import Base, get_db
from app.core.config import settings
from app.models.user import User
from app.models.product import Product
from app.core.security import get_password_hash


def get_test_db_url():
    """Create a temporary SQLite database for testing."""
    return "sqlite:///test.db"


@pytest.fixture(scope="session")
def test_engine():
    """Create test database engine."""
    database_url = get_test_db_url()
    engine = create_engine(database_url, connect_args={"check_same_thread": False})
    Base.metadata.create_all(bind=engine)
    yield engine
    # Cleanup
    try:
        os.remove("test.db")
    except FileNotFoundError:
        pass


@pytest.fixture(scope="function")
def test_db(test_engine):
    """Create a test database session."""
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

    # Create tables
    Base.metadata.create_all(bind=test_engine)

    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        # Clean up tables for next test
        Base.metadata.drop_all(bind=test_engine)


@pytest.fixture(scope="function")
def client(test_db):
    """Create test client with test database."""
    def override_get_db():
        try:
            yield test_db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def test_user_data():
    """Test user data."""
    return {
        "username": "testuser",
        "email": "test@example.com",
        "password": "testpassword123",
        "full_name": "Test User"
    }


@pytest.fixture
def test_product_data():
    """Test product data."""
    return {
        "name": "Test Product",
        "description": "A test product",
        "price": 99.99,
        "quantity": 10,
        "image_url": "https://example.com/image.jpg"
    }


@pytest.fixture
def authenticated_user(client, test_db, test_user_data):
    """Create an authenticated user and return auth headers."""
    # Create user
    response = client.post("/api/v1/auth/register", json=test_user_data)
    assert response.status_code == 201

    # Login to get token
    login_data = {
        "username": test_user_data["username"],
        "password": test_user_data["password"]
    }
    response = client.post("/api/v1/auth/token", data=login_data)
    assert response.status_code == 200

    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def sample_user(test_db):
    """Create a sample user in the database."""
    user = User(
        username="sampleuser",
        email="sample@example.com",
        hashed_password=get_password_hash("samplepass123")
    )
    test_db.add(user)
    test_db.commit()
    test_db.refresh(user)
    return user


@pytest.fixture
def sample_product(test_db):
    """Create a sample product in the database."""
    product = Product(
        name="Sample Product",
        description="A sample product for testing",
        price=29.99,
        quantity=5,
        image_url="https://example.com/sample.jpg"
    )
    test_db.add(product)
    test_db.commit()
    test_db.refresh(product)
    return product