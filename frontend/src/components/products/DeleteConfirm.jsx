// src/components/products/DeleteConfirm.jsx
// Modal de confirmación para eliminar productos del inventario

import { useState } from 'react';
import { productsAPI } from '../../services/api';

const DeleteConfirm = ({ product, onConfirm, onCancel }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  // Formatear precio
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Manejar confirmación de eliminación
  const handleConfirmDelete = async () => {
    try {
      setIsDeleting(true);
      setError(null);

      // Llamar API para eliminar producto
      await productsAPI.delete(product.id);

      // Notificar éxito
      if (onConfirm) {
        onConfirm();
      }
    } catch (error) {
      setError('Error al eliminar el producto: ' + error.message);
      setIsDeleting(false);
    }
  };

  // Manejar cancelación
  const handleCancel = () => {
    if (!isDeleting && onCancel) {
      onCancel();
    }
  };

  // Manejar click en el overlay (cerrar modal)
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      handleCancel();
    }
  };

  // Calcular valor total del stock
  const totalValue = product.price * product.quantity;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleOverlayClick}
    >
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-screen overflow-y-auto">
        {/* Header del modal */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg
                className="w-6 h-6 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-lg font-medium text-gray-900">
                Confirmar eliminación
              </h3>
            </div>
          </div>
          
          {!isDeleting && (
            <button
              onClick={handleCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Contenido del modal */}
        <div className="p-6">
          {/* Mensaje de error */}
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <svg className="w-5 h-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          )}

          {/* Mensaje principal */}
          <div className="mb-6">
            <p className="text-gray-600 mb-4">
              ¿Estás seguro que deseas eliminar este producto del inventario? 
              Esta acción no se puede deshacer.
            </p>
          </div>

          {/* Información del producto */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-start space-x-4">
              {/* Imagen del producto */}
              <div className="flex-shrink-0">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-16 h-16 object-cover rounded-md border"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : (
                  <div className="w-16 h-16 bg-gray-200 rounded-md flex items-center justify-center">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                )}
                
                {/* Placeholder cuando falla la imagen */}
                <div className="w-16 h-16 bg-gray-200 rounded-md hidden items-center justify-center">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
              </div>

              {/* Detalles del producto */}
              <div className="flex-1 min-w-0">
                <h4 className="text-lg font-medium text-gray-900 mb-2 truncate">
                  {product.name}
                </h4>
                
                <div className="space-y-1 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>ID:</span>
                    <span className="font-mono">{product.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Precio:</span>
                    <span className="font-medium">{formatPrice(product.price)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Stock:</span>
                    <span className={`font-medium ${
                      product.quantity === 0 ? 'text-red-600' : 
                      product.quantity <= 5 ? 'text-yellow-600' : 
                      'text-green-600'
                    }`}>
                      {product.quantity} unidades
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-gray-200 pt-1 mt-2">
                    <span>Valor total:</span>
                    <span className="font-medium text-gray-900">{formatPrice(totalValue)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Descripción si existe */}
            {product.description && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Descripción:</span> {product.description}
                </p>
              </div>
            )}
          </div>

          {/* Advertencias adicionales */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-6">
            <div className="flex">
              <svg className="w-5 h-5 text-yellow-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <div className="text-sm">
                <p className="text-yellow-800 font-medium">Consecuencias de eliminar este producto:</p>
                <ul className="text-yellow-700 mt-1 space-y-1">
                  <li>• Se perderá el registro permanentemente</li>
                  <li>• Se eliminará el historial del producto</li>
                  {product.quantity > 0 && (
                    <li>• Se perderán {product.quantity} unidades del inventario</li>
                  )}
                  {totalValue > 0 && (
                    <li>• Se perderá un valor de {formatPrice(totalValue)} en stock</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Footer con botones */}
        <div className="flex flex-col-reverse sm:flex-row gap-3 px-6 py-4 bg-gray-50 border-t border-gray-200">
          {/* Botón cancelar */}
          <button
            onClick={handleCancel}
            disabled={isDeleting}
            className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancelar
          </button>

          {/* Botón eliminar */}
          <button
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isDeleting ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Eliminando...
              </>
            ) : (
              <>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Eliminar producto
              </>
            ) }
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirm;