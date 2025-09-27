"""Test product CRUD operations and endpoints."""

import pytest
from fastapi.testclient import TestClient

from app.services.product_service import (
    create_product,
    get_product,
    get_products,
    update_product,
    delete_product,
)
from app.schemas.product import ProductCreate, ProductUpdate


class TestProductService:
    """Test product service functions."""

    def test_create_product_service(self, test_db, test_product_data):
        """Test product creation service."""
        product_create = ProductCreate(**test_product_data)
        product = create_product(test_db, product_create)

        assert product.name == test_product_data["name"]
        assert product.description == test_product_data["description"]
        assert product.price == test_product_data["price"]
        assert product.quantity == test_product_data["quantity"]
        assert product.image_url == test_product_data["image_url"]
        assert product.id is not None

    def test_get_product_service(self, test_db, sample_product):
        """Test get single product service."""
        product = get_product(test_db, sample_product.id)

        assert product.id == sample_product.id
        assert product.name == sample_product.name
        assert product.description == sample_product.description
        assert product.price == sample_product.price
        assert product.quantity == sample_product.quantity

    def test_get_product_service_not_found(self, test_db):
        """Test get product with non-existent ID."""
        with pytest.raises(ValueError, match="Product not found"):
            get_product(test_db, 99999)

    def test_get_products_service(self, test_db):
        """Test get all products service."""
        # Create multiple products
        product_data1 = ProductCreate(
            name="Product 1",
            description="Description 1",
            price=10.0,
            quantity=5
        )
        product_data2 = ProductCreate(
            name="Product 2",
            description="Description 2",
            price=20.0,
            quantity=3
        )

        create_product(test_db, product_data1)
        create_product(test_db, product_data2)

        products = get_products(test_db)

        assert len(products) == 2
        assert products[0].name in ["Product 1", "Product 2"]
        assert products[1].name in ["Product 1", "Product 2"]

    def test_get_products_service_with_pagination(self, test_db):
        """Test get products with pagination."""
        # Create multiple products
        for i in range(5):
            product_data = ProductCreate(
                name=f"Product {i}",
                description=f"Description {i}",
                price=float((i + 1) * 10),
                quantity=i + 1
            )
            create_product(test_db, product_data)

        # Test pagination
        products_page1 = get_products(test_db, skip=0, limit=2)
        products_page2 = get_products(test_db, skip=2, limit=2)

        assert len(products_page1) == 2
        assert len(products_page2) == 2
        assert products_page1[0].id != products_page2[0].id

    def test_update_product_service(self, test_db, sample_product):
        """Test product update service."""
        update_data = ProductUpdate(
            name="Updated Product",
            description="Updated description",
            price=199.99,
            quantity=20,
            image_url="https://example.com/updated.jpg"
        )

        updated_product = update_product(test_db, sample_product.id, update_data)

        assert updated_product.id == sample_product.id
        assert updated_product.name == "Updated Product"
        assert updated_product.description == "Updated description"
        assert updated_product.price == 199.99
        assert updated_product.quantity == 20
        assert updated_product.image_url == "https://example.com/updated.jpg"

    def test_update_product_service_partial(self, test_db, sample_product):
        """Test partial product update service."""
        original_name = sample_product.name
        original_price = sample_product.price

        update_data = ProductUpdate(
            name="Partially Updated Product",
            description=sample_product.description,
            price=sample_product.price,
            quantity=sample_product.quantity,
            image_url=sample_product.image_url
        )

        updated_product = update_product(test_db, sample_product.id, update_data)

        assert updated_product.name == "Partially Updated Product"
        assert updated_product.price == original_price  # Should remain the same

    def test_update_product_service_not_found(self, test_db):
        """Test update product with non-existent ID."""
        update_data = ProductUpdate(
            name="Updated Product",
            description="Updated description",
            price=199.99,
            quantity=20
        )

        with pytest.raises(ValueError, match="Product not found"):
            update_product(test_db, 99999, update_data)

    def test_delete_product_service(self, test_db, sample_product):
        """Test product deletion service."""
        product_id = sample_product.id

        # Delete the product
        deleted_product = delete_product(test_db, product_id)

        assert deleted_product.id == product_id

        # Verify it's deleted
        with pytest.raises(ValueError, match="Product not found"):
            get_product(test_db, product_id)

    def test_delete_product_service_not_found(self, test_db):
        """Test delete product with non-existent ID."""
        with pytest.raises(ValueError, match="Product not found"):
            delete_product(test_db, 99999)


class TestProductEndpoints:
    """Test product API endpoints."""

    def test_create_product_endpoint(self, client, authenticated_user, test_product_data):
        """Test product creation endpoint."""
        response = client.post(
            "/api/v1/products/",
            json=test_product_data,
            headers=authenticated_user
        )

        assert response.status_code == 201
        data = response.json()
        assert data["name"] == test_product_data["name"]
        assert data["description"] == test_product_data["description"]
        assert data["price"] == test_product_data["price"]
        assert data["quantity"] == test_product_data["quantity"]
        assert data["image_url"] == test_product_data["image_url"]
        assert "id" in data

    def test_create_product_endpoint_unauthenticated(self, client, test_product_data):
        """Test product creation without authentication."""
        response = client.post("/api/v1/products/", json=test_product_data)
        assert response.status_code == 401

    def test_create_product_endpoint_invalid_data(self, client, authenticated_user):
        """Test product creation with invalid data."""
        invalid_data = {
            "name": "",  # Empty name
            "price": -10,  # Negative price
            "quantity": -5  # Negative quantity
        }

        response = client.post(
            "/api/v1/products/",
            json=invalid_data,
            headers=authenticated_user
        )
        assert response.status_code == 422

    def test_get_products_endpoint(self, client, authenticated_user):
        """Test get all products endpoint."""
        # First create some products
        product1 = {
            "name": "Product 1",
            "description": "Description 1",
            "price": 10.0,
            "quantity": 5
        }
        product2 = {
            "name": "Product 2",
            "description": "Description 2",
            "price": 20.0,
            "quantity": 3
        }

        client.post("/api/v1/products/", json=product1, headers=authenticated_user)
        client.post("/api/v1/products/", json=product2, headers=authenticated_user)

        # Get all products
        response = client.get("/api/v1/products/", headers=authenticated_user)

        assert response.status_code == 200
        data = response.json()
        assert len(data) == 2
        assert any(p["name"] == "Product 1" for p in data)
        assert any(p["name"] == "Product 2" for p in data)

    def test_get_products_endpoint_with_pagination(self, client, authenticated_user):
        """Test get products with pagination parameters."""
        # Create multiple products
        for i in range(5):
            product_data = {
                "name": f"Product {i}",
                "description": f"Description {i}",
                "price": float(i * 10),
                "quantity": i + 1
            }
            client.post("/api/v1/products/", json=product_data, headers=authenticated_user)

        # Test pagination
        response = client.get(
            "/api/v1/products/?skip=1&limit=2",
            headers=authenticated_user
        )

        assert response.status_code == 200
        data = response.json()
        assert len(data) == 2

    def test_get_products_endpoint_unauthenticated(self, client):
        """Test get products without authentication."""
        response = client.get("/api/v1/products/")
        assert response.status_code == 401

    def test_get_single_product_endpoint(self, client, authenticated_user, test_product_data):
        """Test get single product endpoint."""
        # First create a product
        create_response = client.post(
            "/api/v1/products/",
            json=test_product_data,
            headers=authenticated_user
        )
        product_id = create_response.json()["id"]

        # Get the product
        response = client.get(f"/api/v1/products/{product_id}", headers=authenticated_user)

        assert response.status_code == 200
        data = response.json()
        assert data["id"] == product_id
        assert data["name"] == test_product_data["name"]

    def test_get_single_product_endpoint_not_found(self, client, authenticated_user):
        """Test get single product with non-existent ID."""
        response = client.get("/api/v1/products/99999", headers=authenticated_user)
        assert response.status_code == 404
        assert "Product not found" in response.json()["detail"]

    def test_get_single_product_endpoint_unauthenticated(self, client):
        """Test get single product without authentication."""
        response = client.get("/api/v1/products/1")
        assert response.status_code == 401

    def test_update_product_endpoint(self, client, authenticated_user, test_product_data):
        """Test product update endpoint."""
        # First create a product
        create_response = client.post(
            "/api/v1/products/",
            json=test_product_data,
            headers=authenticated_user
        )
        product_id = create_response.json()["id"]

        # Update the product
        update_data = {
            "name": "Updated Product",
            "description": "Updated description",
            "price": 199.99,
            "quantity": 20,
            "image_url": "https://example.com/updated.jpg"
        }

        response = client.put(
            f"/api/v1/products/{product_id}",
            json=update_data,
            headers=authenticated_user
        )

        assert response.status_code == 200
        data = response.json()
        assert data["id"] == product_id
        assert data["name"] == "Updated Product"
        assert data["description"] == "Updated description"
        assert data["price"] == 199.99
        assert data["quantity"] == 20

    def test_update_product_endpoint_not_found(self, client, authenticated_user):
        """Test update product with non-existent ID."""
        update_data = {
            "name": "Updated Product",
            "description": "Updated description",
            "price": 199.99,
            "quantity": 20
        }

        response = client.put(
            "/api/v1/products/99999",
            json=update_data,
            headers=authenticated_user
        )
        assert response.status_code == 404
        assert "Product not found" in response.json()["detail"]

    def test_update_product_endpoint_unauthenticated(self, client):
        """Test update product without authentication."""
        update_data = {
            "name": "Updated Product",
            "description": "Updated description",
            "price": 199.99,
            "quantity": 20
        }

        response = client.put("/api/v1/products/1", json=update_data)
        assert response.status_code == 401

    def test_delete_product_endpoint(self, client, authenticated_user, test_product_data):
        """Test product deletion endpoint."""
        # First create a product
        create_response = client.post(
            "/api/v1/products/",
            json=test_product_data,
            headers=authenticated_user
        )
        product_id = create_response.json()["id"]

        # Delete the product
        response = client.delete(f"/api/v1/products/{product_id}", headers=authenticated_user)

        assert response.status_code == 204

        # Verify it's deleted
        get_response = client.get(f"/api/v1/products/{product_id}", headers=authenticated_user)
        assert get_response.status_code == 404

    def test_delete_product_endpoint_not_found(self, client, authenticated_user):
        """Test delete product with non-existent ID."""
        response = client.delete("/api/v1/products/99999", headers=authenticated_user)
        assert response.status_code == 404
        assert "Product not found" in response.json()["detail"]

    def test_delete_product_endpoint_unauthenticated(self, client):
        """Test delete product without authentication."""
        response = client.delete("/api/v1/products/1")
        assert response.status_code == 401


class TestProductValidation:
    """Test product data validation."""

    def test_product_name_required(self, client, authenticated_user):
        """Test that product name is required."""
        product_data = {
            "description": "Test description",
            "price": 10.0,
            "quantity": 5
        }

        response = client.post(
            "/api/v1/products/",
            json=product_data,
            headers=authenticated_user
        )
        assert response.status_code == 422

    def test_product_price_validation(self, client, authenticated_user):
        """Test product price validation."""
        # Negative price
        product_data = {
            "name": "Test Product",
            "price": -10.0,
            "quantity": 5
        }

        response = client.post(
            "/api/v1/products/",
            json=product_data,
            headers=authenticated_user
        )
        assert response.status_code == 422

    def test_product_quantity_validation(self, client, authenticated_user):
        """Test product quantity validation."""
        # Negative quantity
        product_data = {
            "name": "Test Product",
            "price": 10.0,
            "quantity": -5
        }

        response = client.post(
            "/api/v1/products/",
            json=product_data,
            headers=authenticated_user
        )
        assert response.status_code == 422

    def test_product_optional_fields(self, client, authenticated_user):
        """Test that optional fields work correctly."""
        # Minimal product data (only required fields)
        product_data = {
            "name": "Minimal Product",
            "price": 10.0,
            "quantity": 5
        }

        response = client.post(
            "/api/v1/products/",
            json=product_data,
            headers=authenticated_user
        )

        assert response.status_code == 201
        data = response.json()
        assert data["name"] == "Minimal Product"
        assert data["description"] is None
        assert data["image_url"] is None