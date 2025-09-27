# app/services/product_service.py

from sqlalchemy.orm import Session
from fastapi import UploadFile
from app.repositories import product_repo
from app.schemas.product import ProductCreate, ProductUpdate
from app.services.image_service import ImageService


def create_product(db: Session, product_in: ProductCreate, user_id: int):
    return product_repo.create_for_user(db, obj_in=product_in, user_id=user_id)


def get_product(db: Session, product_id: int, user_id: int):
    product = product_repo.get_user_product(db, product_id, user_id)
    if not product:
        raise ValueError("Product not found")
    return product


def get_products(db: Session, user_id: int, skip: int = 0, limit: int = 100):
    return product_repo.get_user_products(db, user_id=user_id, skip=skip, limit=limit)


def update_product(db: Session, product_id: int, user_id: int, product_in: ProductUpdate):
    product = product_repo.update_user_product(db, product_id, user_id, product_in)
    if not product:
        raise ValueError("Product not found")
    return product


def delete_product(db: Session, product_id: int, user_id: int):
    # Get product first to clean up images
    product = product_repo.get_user_product(db, product_id, user_id)
    if not product:
        raise ValueError("Product not found")

    # Clean up associated images
    ImageService.cleanup_product_images(user_id, product_id)

    # Delete product from database
    return product_repo.delete_user_product(db, product_id, user_id)


def upload_product_image(db: Session, product_id: int, user_id: int, file: UploadFile):
    """Upload image for a product"""
    # Verify product exists and belongs to user
    product = product_repo.get_user_product(db, product_id, user_id)
    if not product:
        raise ValueError("Product not found")

    # Delete existing image if any
    if product.image_filename:
        ImageService.delete_image(user_id, product_id, product.image_filename)

    # Save new image
    filename = ImageService.process_and_save_image(file, user_id, product_id)

    # Update product with new image info
    update_data = ProductUpdate(
        name=product.name,
        description=product.description,
        price=product.price,
        quantity=product.quantity,
        image_url=product.image_url,
        image_filename=filename,
        has_image=True
    )

    return product_repo.update_user_product(db, product_id, user_id, update_data)


def delete_product_image(db: Session, product_id: int, user_id: int):
    """Delete image from a product"""
    product = product_repo.get_user_product(db, product_id, user_id)
    if not product:
        raise ValueError("Product not found")

    if not product.image_filename:
        raise ValueError("Product has no image")

    # Delete image file
    ImageService.delete_image(user_id, product_id, product.image_filename)

    # Update product to remove image info
    update_data = ProductUpdate(
        name=product.name,
        description=product.description,
        price=product.price,
        quantity=product.quantity,
        image_url=product.image_url,
        image_filename=None,
        has_image=False
    )

    return product_repo.update_user_product(db, product_id, user_id, update_data)


def get_product_image_path(product_id: int, user_id: int, filename: str) -> str:
    """Get the file path for a product image"""
    return ImageService.get_image_path(user_id, product_id, filename)
