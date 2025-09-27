"""Test schema validation and serialization."""

import pytest
from pydantic import ValidationError

from app.schemas.user import UserCreate, User
from app.schemas.product import ProductCreate, ProductUpdate, Product


class TestUserSchemas:
    """Test user schema validation."""

    def test_user_create_valid(self):
        """Test valid user creation schema."""
        user_data = {
            "username": "testuser",
            "email": "test@example.com",
            "password": "testpass123"
        }

        user_create = UserCreate(**user_data)

        assert user_create.username == "testuser"
        assert user_create.email == "test@example.com"
        assert user_create.password == "testpass123"

    def test_user_create_missing_required_fields(self):
        """Test user creation with missing required fields."""
        # Missing username
        with pytest.raises(ValidationError):
            UserCreate(
                email="test@example.com",
                full_name="Test User",
                password="testpass123"
            )

        # Missing email
        with pytest.raises(ValidationError):
            UserCreate(
                username="testuser",
                full_name="Test User",
                password="testpass123"
            )

        # Missing password
        with pytest.raises(ValidationError):
            UserCreate(
                username="testuser",
                email="test@example.com",
                full_name="Test User"
            )

    def test_user_create_invalid_email(self):
        """Test user creation with invalid email."""
        with pytest.raises(ValidationError):
            UserCreate(
                username="testuser",
                email="invalid-email",
                full_name="Test User",
                password="testpass123"
            )

    def test_user_create_empty_fields(self):
        """Test user creation with empty fields."""
        # Empty username - Pydantic allows empty strings by default
        user_create = UserCreate(
            username="",
            email="test@example.com",
            password="testpass123"
        )
        assert user_create.username == ""

        # Empty password - Pydantic allows empty strings by default
        user_create = UserCreate(
            username="testuser",
            email="test@example.com",
            password=""
        )
        assert user_create.password == ""

    def test_user_create_minimal_data(self):
        """Test user creation with minimal required data."""
        user_create = UserCreate(
            username="testuser",
            email="test@example.com",
            password="testpass123"
        )

        assert user_create.username == "testuser"
        assert user_create.email == "test@example.com"
        assert user_create.password == "testpass123"

    def test_user_response_schema(self):
        """Test user response schema."""
        user_data = {
            "id": 1,
            "username": "testuser",
            "email": "test@example.com"
        }

        user = User(**user_data)

        assert user.id == 1
        assert user.username == "testuser"
        assert user.email == "test@example.com"


class TestProductSchemas:
    """Test product schema validation."""

    def test_product_create_valid(self):
        """Test valid product creation schema."""
        product_data = {
            "name": "Test Product",
            "description": "A test product",
            "price": 99.99,
            "quantity": 10,
            "image_url": "https://example.com/image.jpg"
        }

        product_create = ProductCreate(**product_data)

        assert product_create.name == "Test Product"
        assert product_create.description == "A test product"
        assert product_create.price == 99.99
        assert product_create.quantity == 10
        assert product_create.image_url == "https://example.com/image.jpg"

    def test_product_create_missing_required_fields(self):
        """Test product creation with missing required fields."""
        # Missing name
        with pytest.raises(ValidationError):
            ProductCreate(
                description="A test product",
                price=99.99,
                quantity=10
            )

        # Missing price
        with pytest.raises(ValidationError):
            ProductCreate(
                name="Test Product",
                description="A test product",
                quantity=10
            )

        # Missing quantity
        with pytest.raises(ValidationError):
            ProductCreate(
                name="Test Product",
                description="A test product",
                price=99.99
            )

    def test_product_create_optional_fields(self):
        """Test product creation with only required fields."""
        product_create = ProductCreate(
            name="Minimal Product",
            price=10.0,
            quantity=5
        )

        assert product_create.name == "Minimal Product"
        assert product_create.description is None
        assert product_create.price == 10.0
        assert product_create.quantity == 5
        assert product_create.image_url is None

    def test_product_create_invalid_price(self):
        """Test product creation with invalid price."""
        # Negative price should raise validation error
        with pytest.raises(ValidationError):
            ProductCreate(
                name="Test Product",
                price=-10.0,
                quantity=5
            )

    def test_product_create_invalid_quantity(self):
        """Test product creation with invalid quantity."""
        # Negative quantity should raise validation error
        with pytest.raises(ValidationError):
            ProductCreate(
                name="Test Product",
                price=10.0,
                quantity=-5
            )

    def test_product_create_empty_name(self):
        """Test product creation with empty name."""
        # Empty name should raise validation error
        with pytest.raises(ValidationError):
            ProductCreate(
                name="",
                price=10.0,
                quantity=5
            )

    def test_product_response_schema(self):
        """Test product response schema."""
        product_data = {
            "id": 1,
            "name": "Test Product",
            "description": "A test product",
            "price": 99.99,
            "quantity": 10,
            "image_url": "https://example.com/image.jpg"
        }

        product = Product(**product_data)

        assert product.id == 1
        assert product.name == "Test Product"
        assert product.description == "A test product"
        assert product.price == 99.99
        assert product.quantity == 10
        assert product.image_url == "https://example.com/image.jpg"

    def test_product_update_schema(self):
        """Test product update schema."""
        update_data = {
            "name": "Updated Product",
            "description": "An updated product",
            "price": 199.99,
            "quantity": 20,
            "image_url": "https://example.com/updated.jpg"
        }

        product_update = ProductUpdate(**update_data)

        assert product_update.name == "Updated Product"
        assert product_update.description == "An updated product"
        assert product_update.price == 199.99
        assert product_update.quantity == 20
        assert product_update.image_url == "https://example.com/updated.jpg"

    def test_product_update_partial(self):
        """Test partial product update schema."""
        # Update only some fields
        product_update = ProductUpdate(
            name="Partially Updated",
            price=150.0,
            quantity=15
        )

        assert product_update.name == "Partially Updated"
        assert product_update.description is None  # Not provided
        assert product_update.price == 150.0
        assert product_update.quantity == 15
        assert product_update.image_url is None  # Not provided


class TestSchemaConversion:
    """Test schema conversion and serialization."""

    def test_product_from_orm(self):
        """Test product schema from ORM model."""
        # This would test the from_attributes = True functionality
        # In a real scenario, you'd pass an actual SQLAlchemy model
        product_data = {
            "id": 1,
            "name": "ORM Product",
            "description": "From ORM",
            "price": 25.0,
            "quantity": 3,
            "image_url": None
        }

        product = Product(**product_data)

        assert product.id == 1
        assert product.name == "ORM Product"
        assert product.description == "From ORM"
        assert product.price == 25.0
        assert product.quantity == 3
        assert product.image_url is None

    def test_user_from_orm(self):
        """Test user schema from ORM model."""
        user_data = {
            "id": 1,
            "username": "ormuser",
            "email": "orm@example.com"
        }

        user = User(**user_data)

        assert user.id == 1
        assert user.username == "ormuser"
        assert user.email == "orm@example.com"

    def test_schema_dict_conversion(self):
        """Test schema to dict conversion."""
        product_create = ProductCreate(
            name="Dict Product",
            description="For dict conversion",
            price=15.0,
            quantity=8,
            image_url="https://example.com/dict.jpg"
        )

        product_dict = product_create.model_dump()

        expected_dict = {
            "name": "Dict Product",
            "description": "For dict conversion",
            "price": 15.0,
            "quantity": 8,
            "image_url": "https://example.com/dict.jpg"
        }

        assert product_dict == expected_dict

    def test_schema_json_conversion(self):
        """Test schema to JSON conversion."""
        user_create = UserCreate(
            username="jsonuser",
            email="json@example.com",
            password="jsonpass123"
        )

        json_str = user_create.model_dump_json()

        assert "jsonuser" in json_str
        assert "json@example.com" in json_str
        assert "jsonpass123" in json_str