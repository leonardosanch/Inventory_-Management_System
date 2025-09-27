# app/schemas/product.py

from pydantic import BaseModel, Field
from typing import Optional


class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, description="Product name cannot be empty")
    description: Optional[str] = None
    price: float = Field(..., gt=0, description="Price must be greater than 0")
    quantity: int = Field(..., ge=0, description="Quantity must be greater than or equal to 0")
    image_url: Optional[str] = None
    image_filename: Optional[str] = None
    has_image: bool = False


class ProductCreate(ProductBase):
    pass


class ProductUpdate(ProductBase):
    pass


class Product(ProductBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True  # Soporta conversión desde modelo SQLAlchemy
