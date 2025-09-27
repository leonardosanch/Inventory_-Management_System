"""Test authentication endpoints and functionality."""

import pytest
from fastapi.testclient import TestClient

from app.core.security import verify_password, get_password_hash, create_access_token
from app.services.auth_service import authenticate_user, create_user
from app.schemas.user import UserCreate


class TestPasswordHashing:
    """Test password hashing functionality."""

    def test_password_hashing(self):
        """Test password hashing and verification."""
        password = "testpassword123"
        hashed = get_password_hash(password)

        assert hashed != password
        assert verify_password(password, hashed) is True
        assert verify_password("wrongpassword", hashed) is False

    def test_different_passwords_different_hashes(self):
        """Test that different passwords produce different hashes."""
        password1 = "password1"
        password2 = "password2"

        hash1 = get_password_hash(password1)
        hash2 = get_password_hash(password2)

        assert hash1 != hash2


class TestJWTToken:
    """Test JWT token functionality."""

    def test_create_access_token(self):
        """Test JWT token creation."""
        data = {"sub": "testuser"}
        token = create_access_token(data)

        assert token is not None
        assert isinstance(token, str)
        assert len(token) > 0

    def test_token_with_custom_expiry(self):
        """Test token creation with custom expiry."""
        from datetime import timedelta

        data = {"sub": "testuser"}
        token = create_access_token(data, expires_delta=timedelta(minutes=60))

        assert token is not None
        assert isinstance(token, str)


class TestAuthService:
    """Test authentication service functions."""

    def test_create_user_service(self, test_db):
        """Test user creation service."""
        user_data = UserCreate(
            username="testuser",
            email="test@example.com",
            password="testpass123"
        )

        user = create_user(test_db, user_data)

        assert user.username == "testuser"
        assert user.email == "test@example.com"
        assert user.hashed_password != "testpass123"  # Should be hashed

    def test_authenticate_user_success(self, test_db, sample_user):
        """Test successful user authentication."""
        # The sample_user fixture creates a user with password "samplepass123"
        user = authenticate_user(test_db, "sampleuser", "samplepass123")

        assert user is not None
        assert user.username == "sampleuser"

    def test_authenticate_user_wrong_password(self, test_db, sample_user):
        """Test authentication with wrong password."""
        user = authenticate_user(test_db, "sampleuser", "wrongpassword")

        assert user is False

    def test_authenticate_user_nonexistent(self, test_db):
        """Test authentication with non-existent user."""
        user = authenticate_user(test_db, "nonexistent", "password")

        assert user is False


class TestAuthEndpoints:
    """Test authentication API endpoints."""

    def test_register_user_success(self, client, test_user_data):
        """Test successful user registration."""
        response = client.post("/api/v1/auth/register", json=test_user_data)

        assert response.status_code == 201
        data = response.json()
        assert data["msg"] == "User created successfully"
        assert "user_id" in data
        assert isinstance(data["user_id"], int)

    def test_register_user_duplicate_username(self, client, test_user_data):
        """Test registration with duplicate username."""
        # First registration
        response1 = client.post("/api/v1/auth/register", json=test_user_data)
        assert response1.status_code == 201

        # Second registration with same username
        response2 = client.post("/api/v1/auth/register", json=test_user_data)
        assert response2.status_code == 400
        assert "Username already registered" in response2.json()["detail"]

    def test_register_user_duplicate_email(self, client, test_user_data):
        """Test registration with duplicate email."""
        # First registration
        response1 = client.post("/api/v1/auth/register", json=test_user_data)
        assert response1.status_code == 201

        # Second registration with same email but different username
        user_data_2 = test_user_data.copy()
        user_data_2["username"] = "differentuser"
        response2 = client.post("/api/v1/auth/register", json=user_data_2)
        assert response2.status_code == 400
        assert "Email already registered" in response2.json()["detail"]

    def test_register_user_invalid_data(self, client):
        """Test registration with invalid data."""
        invalid_data = {
            "username": "",  # Empty username
            "email": "invalid-email",  # Invalid email
            "password": "123"  # Too short password
        }

        response = client.post("/api/v1/auth/register", json=invalid_data)
        assert response.status_code == 422  # Validation error

    def test_login_success(self, client, test_user_data):
        """Test successful login."""
        # First register a user
        client.post("/api/v1/auth/register", json=test_user_data)

        # Then login
        login_data = {
            "username": test_user_data["username"],
            "password": test_user_data["password"]
        }
        response = client.post("/api/v1/auth/token", data=login_data)

        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
        assert len(data["access_token"]) > 0

    def test_login_wrong_password(self, client, test_user_data):
        """Test login with wrong password."""
        # First register a user
        client.post("/api/v1/auth/register", json=test_user_data)

        # Then login with wrong password
        login_data = {
            "username": test_user_data["username"],
            "password": "wrongpassword"
        }
        response = client.post("/api/v1/auth/token", data=login_data)

        assert response.status_code == 401
        assert "Incorrect username or password" in response.json()["detail"]

    def test_login_nonexistent_user(self, client):
        """Test login with non-existent user."""
        login_data = {
            "username": "nonexistent",
            "password": "password"
        }
        response = client.post("/api/v1/auth/token", data=login_data)

        assert response.status_code == 401
        assert "Incorrect username or password" in response.json()["detail"]

    def test_login_missing_credentials(self, client):
        """Test login with missing credentials."""
        # Missing password
        response1 = client.post("/api/v1/auth/token", data={"username": "test"})
        assert response1.status_code == 422

        # Missing username
        response2 = client.post("/api/v1/auth/token", data={"password": "test"})
        assert response2.status_code == 422

        # Empty data
        response3 = client.post("/api/v1/auth/token", data={})
        assert response3.status_code == 422


class TestProtectedEndpoints:
    """Test protected endpoint access."""

    def test_access_protected_endpoint_with_token(self, client, authenticated_user):
        """Test accessing protected endpoint with valid token."""
        response = client.get("/api/v1/products/", headers=authenticated_user)
        assert response.status_code == 200

    def test_access_protected_endpoint_without_token(self, client):
        """Test accessing protected endpoint without token."""
        response = client.get("/api/v1/products/")
        assert response.status_code == 401
        assert "Not authenticated" in response.json()["detail"]

    def test_access_protected_endpoint_invalid_token(self, client):
        """Test accessing protected endpoint with invalid token."""
        headers = {"Authorization": "Bearer invalid_token"}
        response = client.get("/api/v1/products/", headers=headers)
        assert response.status_code == 401

    def test_access_protected_endpoint_malformed_header(self, client):
        """Test accessing protected endpoint with malformed auth header."""
        # Missing Bearer prefix
        headers1 = {"Authorization": "token123"}
        response1 = client.get("/api/v1/products/", headers=headers1)
        assert response1.status_code == 401

        # Wrong format
        headers2 = {"Authorization": "Basic token123"}
        response2 = client.get("/api/v1/products/", headers=headers2)
        assert response2.status_code == 401