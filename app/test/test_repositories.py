"""Test repository layer functionality."""

import pytest
from app.repositories.user_repository import UserRepository
from app.repositories.product_repository import ProductRepository
from app.models.user import User
from app.models.product import Product
from app.schemas.user import UserCreate
from app.schemas.product import ProductCreate, ProductUpdate


class TestUserRepository:
    """Test user repository operations."""

    @pytest.fixture
    def user_repo(self):
        """Create user repository instance."""
        return UserRepository()

    def test_create_user_repository(self, test_db, user_repo):
        """Test user creation in repository."""
        user_data = UserCreate(
            username="repouser",
            email="repo@example.com",
            full_name="Repository User",
            password="repopass123"
        )

        user = user_repo.create(test_db, obj_in=user_data)

        assert user.username == "repouser"
        assert user.email == "repo@example.com"
        assert user.full_name == "Repository User"
        assert user.id is not None

    def test_get_user_by_id_repository(self, test_db, user_repo, sample_user):
        """Test get user by ID in repository."""
        user = user_repo.get(test_db, sample_user.id)

        assert user is not None
        assert user.id == sample_user.id
        assert user.username == sample_user.username

    def test_get_user_by_username_repository(self, test_db, user_repo, sample_user):
        """Test get user by username in repository."""
        user = user_repo.get_by_username(test_db, sample_user.username)

        assert user is not None
        assert user.username == sample_user.username
        assert user.id == sample_user.id

    def test_get_user_by_email_repository(self, test_db, user_repo, sample_user):
        """Test get user by email in repository."""
        user = user_repo.get_by_email(test_db, sample_user.email)

        assert user is not None
        assert user.email == sample_user.email
        assert user.id == sample_user.id

    def test_get_nonexistent_user_repository(self, test_db, user_repo):
        """Test get non-existent user returns None."""
        user = user_repo.get(test_db, 99999)
        assert user is None

        user_by_username = user_repo.get_by_username(test_db, "nonexistent")
        assert user_by_username is None

        user_by_email = user_repo.get_by_email(test_db, "nonexistent@example.com")
        assert user_by_email is None


class TestProductRepository:
    """Test product repository operations."""

    @pytest.fixture
    def product_repo(self):
        """Create product repository instance."""
        return ProductRepository()

    def test_create_product_repository(self, test_db, product_repo):
        """Test product creation in repository."""
        product_data = ProductCreate(
            name="Repository Product",
            description="Created via repository",
            price=50.0,
            quantity=10,
            image_url="https://example.com/repo.jpg"
        )

        product = product_repo.create(test_db, obj_in=product_data)

        assert product.name == "Repository Product"
        assert product.description == "Created via repository"
        assert product.price == 50.0
        assert product.quantity == 10
        assert product.image_url == "https://example.com/repo.jpg"
        assert product.id is not None

    def test_get_product_by_id_repository(self, test_db, product_repo, sample_product):
        """Test get product by ID in repository."""
        product = product_repo.get(test_db, sample_product.id)

        assert product is not None
        assert product.id == sample_product.id
        assert product.name == sample_product.name

    def test_get_multiple_products_repository(self, test_db, product_repo):
        """Test get multiple products in repository."""
        # Create multiple products
        for i in range(3):
            product_data = ProductCreate(
                name=f"Product {i}",
                description=f"Description {i}",
                price=float((i + 1) * 10),
                quantity=i + 1
            )
            product_repo.create(test_db, obj_in=product_data)

        products = product_repo.get_multi(test_db)

        assert len(products) == 3
        assert all(isinstance(p, Product) for p in products)

    def test_get_multiple_products_with_pagination_repository(self, test_db, product_repo):
        """Test get multiple products with pagination in repository."""
        # Create 5 products
        for i in range(5):
            product_data = ProductCreate(
                name=f"Product {i}",
                description=f"Description {i}",
                price=float((i + 1) * 10),
                quantity=i + 1
            )
            product_repo.create(test_db, obj_in=product_data)

        # Test pagination
        products_page1 = product_repo.get_multi(test_db, skip=0, limit=2)
        products_page2 = product_repo.get_multi(test_db, skip=2, limit=2)

        assert len(products_page1) == 2
        assert len(products_page2) == 2
        assert products_page1[0].id != products_page2[0].id

    def test_update_product_repository(self, test_db, product_repo, sample_product):
        """Test product update in repository."""
        update_data = ProductUpdate(
            name="Updated via Repository",
            description="Updated description",
            price=199.99,
            quantity=50,
            image_url="https://example.com/updated-repo.jpg"
        )

        updated_product = product_repo.update(test_db, db_obj=sample_product, obj_in=update_data)

        assert updated_product.id == sample_product.id
        assert updated_product.name == "Updated via Repository"
        assert updated_product.description == "Updated description"
        assert updated_product.price == 199.99
        assert updated_product.quantity == 50

    def test_delete_product_repository(self, test_db, product_repo, sample_product):
        """Test product deletion in repository."""
        product_id = sample_product.id

        deleted_product = product_repo.remove(test_db, product_id)

        assert deleted_product.id == product_id

        # Verify it's deleted
        product = product_repo.get(test_db, product_id)
        assert product is None

    def test_get_nonexistent_product_repository(self, test_db, product_repo):
        """Test get non-existent product returns None."""
        product = product_repo.get(test_db, 99999)
        assert product is None


class TestBaseRepository:
    """Test base repository functionality."""

    def test_base_repository_generic_methods(self, test_db):
        """Test that base repository methods work with different models."""
        from app.repositories.base import BaseRepository

        # Test with Product model
        product_repo = BaseRepository(Product)
        product_data = {
            "name": "Base Repo Product",
            "description": "Created via base repository",
            "price": 25.0,
            "quantity": 5
        }

        # Create using base repository
        product = Product(**product_data)
        test_db.add(product)
        test_db.commit()
        test_db.refresh(product)

        # Get using base repository
        retrieved_product = product_repo.get(test_db, product.id)
        assert retrieved_product is not None
        assert retrieved_product.name == "Base Repo Product"

        # Get multiple using base repository
        products = product_repo.get_multi(test_db)
        assert len(products) >= 1
        assert any(p.name == "Base Repo Product" for p in products)