# app/repositories/__init__.py

from .user_repository import UserRepository
from .product_repository import ProductRepository

# Instancias singleton (opcional, pero común)
user_repo = UserRepository()
product_repo = ProductRepository()
