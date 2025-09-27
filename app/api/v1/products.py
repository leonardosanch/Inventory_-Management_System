from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.product import Product, ProductCreate, ProductUpdate
from app.services.product_service import (
    create_product,
    get_product,
    get_products,
    update_product,
    delete_product,
    upload_product_image,
    delete_product_image,
    get_product_image_path,
)
from app.api.deps import get_current_user
import os

router = APIRouter()


@router.post("/", response_model=Product, status_code=status.HTTP_201_CREATED)
def create_new_product(
    product_in: ProductCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return create_product(db, product_in, current_user.id)


@router.get("/", response_model=list[Product])
def read_products(
    db: Session = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    current_user=Depends(get_current_user),
):
    return get_products(db, current_user.id, skip=skip, limit=limit)


@router.get("/{product_id}", response_model=Product)
def read_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return get_product(db, product_id, current_user.id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.put("/{product_id}", response_model=Product)
def update_existing_product(
    product_id: int,
    product_in: ProductUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return update_product(db, product_id, current_user.id, product_in)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_existing_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        delete_product(db, product_id, current_user.id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/{product_id}/image", response_model=Product)
def upload_product_image_endpoint(
    product_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Upload an image for a product"""
    try:
        return upload_product_image(db, product_id, current_user.id, file)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error uploading image: {str(e)}")


@router.get("/{product_id}/image")
def get_product_image_endpoint(
    product_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Get product image file"""
    try:
        product = get_product(db, product_id, current_user.id)
        if not product.image_filename:
            raise HTTPException(status_code=404, detail="Product has no image")

        image_path = get_product_image_path(product_id, current_user.id, product.image_filename)
        if not image_path or not os.path.exists(image_path):
            raise HTTPException(status_code=404, detail="Image file not found")

        return FileResponse(
            image_path,
            media_type="image/jpeg",
            filename=f"product_{product_id}_image.jpg"
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.delete("/{product_id}/image", response_model=Product)
def delete_product_image_endpoint(
    product_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Delete product image"""
    try:
        return delete_product_image(db, product_id, current_user.id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.put("/{product_id}/image", response_model=Product)
def replace_product_image_endpoint(
    product_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Replace product image (same as upload - overwrites existing)"""
    try:
        return upload_product_image(db, product_id, current_user.id, file)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error replacing image: {str(e)}")
