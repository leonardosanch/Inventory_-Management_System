// src/components/products/ProductCard.jsx
// Tarjeta individual para mostrar detalles de cada producto

import { useState } from 'react';
import { productsAPI } from '../../services/api';

const ProductCard = ({ product, onSelect, onEdit, onDelete }) => {
  const [imageError, setImageError] = useState(false);

  // Formatear precio
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Determinar color del badge de stock
  const getStockBadge = (quantity) => {
    if (quantity === 0) {
      return {
        color: 'bg-red-100 text-red-800 border-red-200',
        text: 'Agotado'
      };
    } else if (quantity <= 5) {
      return {
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        text: 'Poco stock'
      };
    } else {
      return {
        color: 'bg-green-100 text-green-800 border-green-200',
        text: 'En stock'
      };
    }
  };

  const stockBadge = getStockBadge(product.quantity);

  // Manejar click en la tarjeta
  const handleCardClick = () => {
    if (onSelect) {
      onSelect(product);
    }
  };

  // Manejar error de imagen
  const handleImageError = () => {
    setImageError(true);
  };

  // Obtener URL de imagen según el tipo disponible
  const getImageUrl = () => {
    // Priorizar imagen subida localmente
    if (product.has_image && product.image_filename) {
      return productsAPI.getImageUrl(product.id);
    }
    // Fallback a URL externa
    if (product.image_url) {
      return product.image_url;
    }
    return null;
  };

  const imageUrl = getImageUrl();

  return (
    <div 
      className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow duration-200 overflow-hidden cursor-pointer group"
      onClick={handleCardClick}
    >
      {/* Imagen del producto */}
      <div className="relative h-48 bg-gray-100">
        {imageUrl && !imageError ? (
          <img
            src={imageUrl}
            alt={product.name}
            onError={handleImageError}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        ) : (
          // Placeholder cuando no hay imagen
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
            <svg 
              className="w-16 h-16 text-gray-400" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={1.5} 
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" 
              />
            </svg>
          </div>
        )}

        {/* Badge de stock en la esquina */}
        <div className="absolute top-2 right-2">
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${stockBadge.color}`}>
            {stockBadge.text}
          </span>
        </div>

        {/* Overlay con acciones (solo visible en hover) */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="flex space-x-2">
            {onEdit && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(product);
                }}
                className="p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors"
                title="Editar producto"
              >
                <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            )}
            {onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(product);
                }}
                className="p-2 bg-white rounded-full shadow-md hover:bg-red-50 transition-colors"
                title="Eliminar producto"
              >
                <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Contenido de la tarjeta */}
      <div className="p-4">
        {/* Nombre y precio */}
        <div className="mb-2">
          <h3 className="text-lg font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors">
            {product.name}
          </h3>
          <p className="text-2xl font-bold text-blue-600">
            {formatPrice(product.price)}
          </p>
        </div>

        {/* Descripción */}
        {product.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {product.description}
          </p>
        )}

        {/* Información de stock */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
            </svg>
            <span className="text-sm text-gray-600">Stock:</span>
            <span className={`text-sm font-medium ${
              product.quantity === 0 ? 'text-red-600' : 
              product.quantity <= 5 ? 'text-yellow-600' : 
              'text-green-600'
            }`}>
              {product.quantity} unidades
            </span>
          </div>

          {/* ID del producto (pequeño) */}
          <span className="text-xs text-gray-400">
            ID: {product.id}
          </span>
        </div>

        {/* Indicador de valor total del stock */}
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Valor en stock:</span>
            <span className="font-medium text-gray-900">
              {formatPrice(product.price * product.quantity)}
            </span>
          </div>
        </div>
      </div>

      {/* Footer con acciones principales (siempre visible) */}
      <div className="px-4 pb-4">
        <div className="flex space-x-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onEdit) onEdit(product);
            }}
            className="flex-1 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            Editar
          </button>
          <button
            onClick={handleCardClick}
            className="flex-1 px-3 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Ver detalles
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;