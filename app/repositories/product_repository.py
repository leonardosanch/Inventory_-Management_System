# app/repositories/product_repository.py

from sqlalchemy.orm import Session
from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate
from app.repositories.base import BaseRepository
from typing import Optional, List


class ProductRepository(BaseRepository[Product]):
    def __init__(self):
        super().__init__(Product)

    def create_for_user(self, db: Session, obj_in: ProductCreate, user_id: int) -> Product:
        """Create a product for a specific user"""
        obj_data = obj_in.model_dump()
        obj_data['user_id'] = user_id
        db_obj = Product(**obj_data)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def get_user_product(self, db: Session, product_id: int, user_id: int) -> Optional[Product]:
        """Get a product by ID for a specific user"""
        return self.get(db, id=product_id, user_id=user_id)

    def get_user_products(self, db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[Product]:
        """Get all products for a specific user"""
        return self.get_multi(db, skip=skip, limit=limit, user_id=user_id)

    def update_user_product(self, db: Session, product_id: int, user_id: int, obj_in: ProductUpdate) -> Optional[Product]:
        """Update a product for a specific user"""
        db_obj = self.get_user_product(db, product_id, user_id)
        if not db_obj:
            return None
        return self.update(db, db_obj=db_obj, obj_in=obj_in)

    def delete_user_product(self, db: Session, product_id: int, user_id: int) -> Optional[Product]:
        """Delete a product for a specific user"""
        return self.remove(db, id=product_id, user_id=user_id)
