// src/components/products/ImageUpload.jsx
// Componente para subir y gestionar imágenes de productos

import { useState, useRef } from 'react';
import { productsAPI } from '../../services/api';

const ImageUpload = ({ product, onImageChange }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  // Obtener URL de imagen actual
  const getCurrentImageUrl = () => {
    if (product?.has_image && product?.image_filename) {
      return productsAPI.getImageUrl(product.id);
    }
    if (product?.image_url) {
      return product.image_url;
    }
    return null;
  };

  // Validar archivo de imagen
  const validateFile = (file) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!allowedTypes.includes(file.type)) {
      return 'Tipo de archivo no permitido. Use JPG, PNG o WebP.';
    }

    if (file.size > maxSize) {
      return 'El archivo es demasiado grande. Máximo 5MB.';
    }

    return null;
  };

  // Manejar selección de archivo
  const handleFileSelect = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validar archivo
    const error = validateFile(file);
    if (error) {
      setUploadError(error);
      return;
    }

    // Si no hay producto (modo creación), solo mostrar preview
    if (!product?.id) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
        setUploadError(null);
        if (onImageChange) onImageChange({ file, preview: e.target.result });
      };
      reader.readAsDataURL(file);
      return;
    }

    // Si hay producto, subir imagen inmediatamente
    await uploadImage(file);
  };

  // Subir imagen al servidor
  const uploadImage = async (file) => {
    if (!product?.id) return;

    try {
      setIsUploading(true);
      setUploadError(null);

      await productsAPI.uploadImage(product.id, file);

      // Notificar cambio
      if (onImageChange) onImageChange({ uploaded: true });

      // Limpiar preview local
      setImagePreview(null);

    } catch (error) {
      setUploadError(error.message || 'Error al subir la imagen');
    } finally {
      setIsUploading(false);
    }
  };

  // Eliminar imagen
  const handleDeleteImage = async () => {
    if (!product?.id || !product?.has_image) return;

    try {
      setIsUploading(true);
      setUploadError(null);

      await productsAPI.deleteImage(product.id);

      // Notificar cambio
      if (onImageChange) onImageChange({ deleted: true });

    } catch (error) {
      setUploadError(error.message || 'Error al eliminar la imagen');
    } finally {
      setIsUploading(false);
    }
  };

  // Abrir selector de archivos
  const openFileSelector = () => {
    fileInputRef.current?.click();
  };

  const currentImageUrl = getCurrentImageUrl();
  const hasImage = currentImageUrl || imagePreview;

  return (
    <div className="space-y-4">
      {/* Título */}
      <label className="block text-sm font-medium text-gray-700">
        Imagen del producto
      </label>

      {/* Área de imagen */}
      <div className="relative">
        {/* Vista de imagen actual o preview */}
        <div className="w-full h-48 border-2 border-dashed border-gray-300 rounded-lg overflow-hidden bg-gray-50">
          {hasImage ? (
            <div className="relative w-full h-full">
              <img
                src={imagePreview || currentImageUrl}
                alt="Producto"
                className="w-full h-full object-cover"
              />

              {/* Overlay con acciones */}
              <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-40 transition-all duration-200 flex items-center justify-center opacity-0 hover:opacity-100">
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={openFileSelector}
                    disabled={isUploading}
                    className="p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors disabled:opacity-50"
                    title="Cambiar imagen"
                  >
                    <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </button>

                  {product?.has_image && (
                    <button
                      type="button"
                      onClick={handleDeleteImage}
                      disabled={isUploading}
                      className="p-2 bg-white rounded-full shadow-md hover:bg-red-50 transition-colors disabled:opacity-50"
                      title="Eliminar imagen"
                    >
                      <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* Indicador de subida */}
              {isUploading && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                  <div className="text-white text-center">
                    <svg className="animate-spin h-8 w-8 mx-auto mb-2" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <p className="text-sm">Subiendo...</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            // Área de drop/click para subir imagen
            <div
              onClick={openFileSelector}
              className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors"
            >
              <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-sm text-gray-600 text-center">
                <span className="font-medium text-blue-600">Haz clic para subir</span>
                <br />
                JPG, PNG o WebP (máx. 5MB)
              </p>
            </div>
          )}
        </div>

        {/* Input de archivo oculto */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Botones de acción (visible solo si no hay imagen) */}
      {!hasImage && (
        <button
          type="button"
          onClick={openFileSelector}
          disabled={isUploading}
          className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          Seleccionar imagen
        </button>
      )}

      {/* Mensaje de error */}
      {uploadError && (
        <div className="bg-red-50 border border-red-200 rounded-md p-3">
          <div className="flex">
            <svg className="w-5 h-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <p className="text-sm text-red-800">{uploadError}</p>
          </div>
        </div>
      )}

      {/* Información de ayuda */}
      <p className="text-xs text-gray-500">
        {product?.id
          ? 'Las imágenes se suben automáticamente al seleccionarlas.'
          : 'Puedes seleccionar una imagen que se subirá después de crear el producto.'
        }
      </p>
    </div>
  );
};

export default ImageUpload;