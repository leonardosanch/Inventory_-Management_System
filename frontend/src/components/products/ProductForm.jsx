// src/components/products/ProductForm.jsx
// Formulario intuitivo para crear y actualizar productos

import { useState, useEffect } from 'react';
import { productsAPI } from '../../services/api';
import ImageUpload from './ImageUpload';

const ProductForm = ({ product = null, onSuccess, onCancel }) => {
  // Determinar si es edición o creación
  const isEditing = !!product;

  // Estados del formulario
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    quantity: '',
    image_url: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [pendingImageFile, setPendingImageFile] = useState(null);
  const [imageUpdated, setImageUpdated] = useState(false);

  // Cargar datos del producto si es edición
  useEffect(() => {
    if (isEditing && product) {
      setFormData({
        name: product.name || '',
        description: product.description || '',
        price: product.price?.toString() || '',
        quantity: product.quantity?.toString() || '',
        image_url: product.image_url || '',
      });
    }
  }, [isEditing, product]);

  // Manejar cambios en los inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpiar error de validación específico
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Limpiar error general
    if (error) {
      setError(null);
    }
  };

  // Validar formulario
  const validateForm = () => {
    const errors = {};

    // Validar nombre (requerido)
    if (!formData.name.trim()) {
      errors.name = 'El nombre del producto es requerido';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'El nombre debe tener al menos 2 caracteres';
    }

    // Validar precio (requerido, positivo)
    if (!formData.price) {
      errors.price = 'El precio es requerido';
    } else {
      const price = parseFloat(formData.price);
      if (isNaN(price) || price <= 0) {
        errors.price = 'El precio debe ser un número positivo';
      }
    }

    // Validar cantidad (requerido, entero no negativo)
    if (!formData.quantity) {
      errors.quantity = 'La cantidad es requerida';
    } else {
      const quantity = parseInt(formData.quantity);
      if (isNaN(quantity) || quantity < 0) {
        errors.quantity = 'La cantidad debe ser un número entero no negativo';
      }
    }

    // Validar URL de imagen (opcional, pero si se proporciona debe ser válida)
    if (formData.image_url && formData.image_url.trim()) {
      try {
        new URL(formData.image_url);
      } catch {
        errors.image_url = 'Debe ser una URL válida (ej: https://ejemplo.com/imagen.jpg)';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Manejar cambios en imagen
  const handleImageChange = ({ file, uploaded, deleted }) => {
    if (file) {
      setPendingImageFile(file);
    }
    if (uploaded || deleted) {
      setImageUpdated(true);
    }
  };

  // Manejar envío del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validar formulario
    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Preparar datos para envío
      const submitData = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
        image_url: formData.image_url.trim() || null,
      };

      let createdProduct;

      // Llamar API según sea creación o edición
      if (isEditing) {
        await productsAPI.update(product.id, submitData);
        createdProduct = { ...product, ...submitData };
      } else {
        createdProduct = await productsAPI.create(submitData);
      }

      // Si hay imagen pendiente para un producto nuevo, subirla
      if (pendingImageFile && createdProduct?.id) {
        try {
          await productsAPI.uploadImage(createdProduct.id, pendingImageFile);
        } catch (imageError) {
          // No fallar toda la operación por un error de imagen
          console.warn('Error uploading image:', imageError);
        }
      }

      // Notificar éxito
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      setError(`Error al ${isEditing ? 'actualizar' : 'crear'} el producto: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Mensaje de error general */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <svg className="w-5 h-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <div>
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Nombre del producto */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
          Nombre del producto *
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          disabled={isLoading}
          className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed ${
            validationErrors.name ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-blue-500'
          }`}
          placeholder="Ej: Laptop HP Pavilion 15"
        />
        {validationErrors.name && (
          <p className="mt-1 text-sm text-red-600">{validationErrors.name}</p>
        )}
      </div>

      {/* Descripción */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
          Descripción
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          disabled={isLoading}
          rows={3}
          className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed ${
            validationErrors.description ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-blue-500'
          }`}
          placeholder="Descripción detallada del producto (opcional)"
        />
        {validationErrors.description && (
          <p className="mt-1 text-sm text-red-600">{validationErrors.description}</p>
        )}
      </div>

      {/* Precio y Cantidad en dos columnas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Precio */}
        <div>
          <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
            Precio (COP) *
          </label>
          <div className="relative">
            <span className="absolute left-3 top-2 text-gray-500">$</span>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleChange}
              disabled={isLoading}
              min="0"
              step="0.01"
              className={`w-full pl-8 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed ${
                validationErrors.price ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-blue-500'
              }`}
              placeholder="0.00"
            />
          </div>
          {validationErrors.price && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.price}</p>
          )}
        </div>

        {/* Cantidad */}
        <div>
          <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-2">
            Cantidad en stock *
          </label>
          <input
            type="number"
            id="quantity"
            name="quantity"
            value={formData.quantity}
            onChange={handleChange}
            disabled={isLoading}
            min="0"
            step="1"
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed ${
              validationErrors.quantity ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-blue-500'
            }`}
            placeholder="0"
          />
          {validationErrors.quantity && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.quantity}</p>
          )}
        </div>
      </div>

      {/* Componente de upload de imagen */}
      <ImageUpload
        product={isEditing ? product : null}
        onImageChange={handleImageChange}
      />

      {/* URL de imagen externa (opcional) */}
      <div>
        <label htmlFor="image_url" className="block text-sm font-medium text-gray-700 mb-2">
          URL de imagen externa (opcional)
        </label>
        <input
          type="url"
          id="image_url"
          name="image_url"
          value={formData.image_url}
          onChange={handleChange}
          disabled={isLoading}
          className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed ${
            validationErrors.image_url ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-blue-500'
          }`}
          placeholder="https://ejemplo.com/imagen.jpg"
        />
        {validationErrors.image_url && (
          <p className="mt-1 text-sm text-red-600">{validationErrors.image_url}</p>
        )}
        <p className="mt-1 text-sm text-gray-500">
          Las imágenes subidas tienen prioridad sobre las URLs externas
        </p>
      </div>

      {/* Botones de acción */}
      <div className="flex flex-col-reverse sm:flex-row gap-3 pt-6 border-t border-gray-200">
        {/* Botón cancelar */}
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancelar
        </button>

        {/* Botón guardar */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {isEditing ? 'Actualizando...' : 'Creando...'}
            </>
          ) : (
            isEditing ? 'Actualizar Producto' : 'Crear Producto'
          )}
        </button>
      </div>
    </form>
  );
};

export default ProductForm;