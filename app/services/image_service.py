# app/services/image_service.py

import os
import uuid
from typing import Optional, List
from PIL import Image
from fastapi import UploadFile, HTTPException
import os.path


UPLOAD_DIR = "uploads/products"
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB
MAX_IMAGE_SIZE = (800, 600)


class ImageService:
    @staticmethod
    def validate_image_file(file: UploadFile) -> None:
        """Validate uploaded image file"""
        # Check file extension
        file_ext = os.path.splitext(file.filename)[1].lower()
        if file_ext not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail=f"File type not allowed. Allowed types: {', '.join(ALLOWED_EXTENSIONS)}"
            )

        # Check file size
        if file.size and file.size > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=400,
                detail=f"File too large. Maximum size: {MAX_FILE_SIZE // (1024*1024)}MB"
            )

    @staticmethod
    def get_user_upload_dir(user_id: int) -> str:
        """Get user-specific upload directory"""
        user_dir = os.path.join(UPLOAD_DIR, str(user_id))
        os.makedirs(user_dir, exist_ok=True)
        return user_dir

    @staticmethod
    def get_product_upload_dir(user_id: int, product_id: int) -> str:
        """Get product-specific upload directory"""
        product_dir = os.path.join(UPLOAD_DIR, str(user_id), str(product_id))
        os.makedirs(product_dir, exist_ok=True)
        return product_dir

    @staticmethod
    def generate_filename(original_filename: str) -> str:
        """Generate unique filename preserving extension"""
        file_ext = os.path.splitext(original_filename)[1].lower()
        unique_filename = f"{uuid.uuid4()}{file_ext}"
        return unique_filename

    @staticmethod
    def process_and_save_image(
        file: UploadFile,
        user_id: int,
        product_id: int
    ) -> str:
        """Process and save uploaded image"""
        # Validate file
        ImageService.validate_image_file(file)

        # Generate filename and paths
        filename = ImageService.generate_filename(file.filename)
        upload_dir = ImageService.get_product_upload_dir(user_id, product_id)
        file_path = os.path.join(upload_dir, filename)

        # Save and process image
        try:
            # Save original file temporarily
            temp_path = f"{file_path}.temp"
            with open(temp_path, "wb") as buffer:
                content = file.file.read()
                buffer.write(content)

            # Process image with PIL
            with Image.open(temp_path) as img:
                # Convert to RGB if necessary
                if img.mode != 'RGB':
                    img = img.convert('RGB')

                # Resize if too large
                img.thumbnail(MAX_IMAGE_SIZE, Image.Resampling.LANCZOS)

                # Save processed image
                img.save(file_path, "JPEG", quality=85, optimize=True)

            # Remove temp file
            os.remove(temp_path)

            return filename

        except Exception as e:
            # Clean up on error
            for path in [file_path, f"{file_path}.temp"]:
                if os.path.exists(path):
                    os.remove(path)
            raise HTTPException(
                status_code=400,
                detail=f"Error processing image: {str(e)}"
            )

    @staticmethod
    def delete_image(user_id: int, product_id: int, filename: str) -> bool:
        """Delete product image file"""
        try:
            file_path = os.path.join(
                ImageService.get_product_upload_dir(user_id, product_id),
                filename
            )
            if os.path.exists(file_path):
                os.remove(file_path)
                return True
            return False
        except Exception:
            return False

    @staticmethod
    def get_image_path(user_id: int, product_id: int, filename: str) -> Optional[str]:
        """Get full path to image file"""
        file_path = os.path.join(
            ImageService.get_product_upload_dir(user_id, product_id),
            filename
        )
        return file_path if os.path.exists(file_path) else None

    @staticmethod
    def cleanup_product_images(user_id: int, product_id: int) -> None:
        """Remove all images for a product"""
        try:
            product_dir = os.path.join(UPLOAD_DIR, str(user_id), str(product_id))
            if os.path.exists(product_dir):
                for filename in os.listdir(product_dir):
                    file_path = os.path.join(product_dir, filename)
                    if os.path.isfile(file_path):
                        os.remove(file_path)
                os.rmdir(product_dir)
        except Exception:
            pass  # Ignore cleanup errors