// src/pages/DashboardPage.jsx
// Página principal del dashboard de inventario

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import ProductList from '../components/products/ProductList';
import ProductForm from '../components/products/ProductForm';
import DeleteConfirm from '../components/products/DeleteConfirm';
import Header from '../components/layout/Header';

const DashboardPage = () => {
  // Estados del dashboard
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [showProductDetails, setShowProductDetails] = useState(false);

  const { user, isAuthenticated } = useAuth();

  // Forzar refresh de la lista de productos
  const triggerRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  // Manejar selección de producto (ver detalles)
  const handleProductSelect = (product) => {
    setSelectedProduct(product);
    setShowProductDetails(true);
    setIsEditing(false);
    setIsCreating(false);
  };

  // Manejar edición de producto
  const handleProductEdit = (product) => {
    setSelectedProduct(product);
    setIsEditing(true);
    setIsCreating(false);
    setShowProductDetails(false);
  };

  // Manejar eliminación de producto
  const handleProductDelete = (product) => {
    setProductToDelete(product);
  };

  // Manejar creación de nuevo producto
  const handleCreateProduct = () => {
    setSelectedProduct(null);
    setIsCreating(true);
    setIsEditing(false);
    setShowProductDetails(false);
  };

  // Manejar éxito en operaciones CRUD
  const handleOperationSuccess = () => {
    setIsCreating(false);
    setIsEditing(false);
    setShowProductDetails(false);
    setSelectedProduct(null);
    setProductToDelete(null);
    triggerRefresh();
  };

  // Manejar cancelación de operaciones
  const handleCancel = () => {
    setIsCreating(false);
    setIsEditing(false);
    setShowProductDetails(false);
    setSelectedProduct(null);
    setProductToDelete(null);
  };

  // Verificar autenticación
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Acceso denegado. Por favor inicia sesión.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <Header />

      {/* Contenido principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header del dashboard */}
        <div className="mb-8">
          <div className="sm:flex sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Dashboard de Inventario
              </h1>
              <p className="mt-2 text-gray-600">
                Gestiona tu inventario de productos de manera eficiente
              </p>
              {user?.username && (
                <p className="text-sm text-gray-500 mt-1">
                  Bienvenido, <span className="font-medium">{user.username}</span>
                </p>
              )}
            </div>
            
            {/* Botón para crear producto */}
            <div className="mt-4 sm:mt-0">
              <button
                onClick={handleCreateProduct}
                className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Nuevo Producto
              </button>
            </div>
          </div>
        </div>

        {/* Contenido dinámico basado en el estado */}
        {isCreating ? (
          // Formulario de creación
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Crear Nuevo Producto
                </h2>
                <button
                  onClick={handleCancel}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <ProductForm
                onSuccess={handleOperationSuccess}
                onCancel={handleCancel}
              />
            </div>
          </div>
        ) : isEditing && selectedProduct ? (
          // Formulario de edición
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Editar Producto
                </h2>
                <button
                  onClick={handleCancel}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <ProductForm
                product={selectedProduct}
                onSuccess={handleOperationSuccess}
                onCancel={handleCancel}
              />
            </div>
          </div>
        ) : showProductDetails && selectedProduct ? (
          // Vista de detalles del producto
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Detalles del Producto
                  </h2>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => handleProductEdit(selectedProduct)}
                      className="inline-flex items-center px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Editar
                    </button>
                    <button
                      onClick={handleCancel}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Información básica */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Información Básica</h3>
                    <dl className="space-y-3">
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Nombre</dt>
                        <dd className="text-sm text-gray-900">{selectedProduct.name}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Descripción</dt>
                        <dd className="text-sm text-gray-900">{selectedProduct.description || 'Sin descripción'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">ID</dt>
                        <dd className="text-sm text-gray-900">{selectedProduct.id}</dd>
                      </div>
                    </dl>
                  </div>
                  
                  {/* Información comercial */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Información Comercial</h3>
                    <dl className="space-y-3">
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Precio</dt>
                        <dd className="text-sm text-gray-900">
                          {new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' }).format(selectedProduct.price)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Stock</dt>
                        <dd className="text-sm text-gray-900">{selectedProduct.quantity} unidades</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Valor total en stock</dt>
                        <dd className="text-sm text-gray-900">
                          {new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' }).format(selectedProduct.price * selectedProduct.quantity)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
                
                {/* Imagen si existe */}
                {selectedProduct.image_url && (
                  <div className="mt-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Imagen</h3>
                    <img
                      src={selectedProduct.image_url}
                      alt={selectedProduct.name}
                      className="max-w-md h-auto rounded-md border"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          // Lista principal de productos
          <ProductList
            onProductSelect={handleProductSelect}
            onProductEdit={handleProductEdit}
            onProductDelete={handleProductDelete}
            refreshTrigger={refreshTrigger}
          />
        )}
      </main>

      {/* Modal de confirmación de eliminación */}
      {productToDelete && (
        <DeleteConfirm
          product={productToDelete}
          onConfirm={handleOperationSuccess}
          onCancel={() => setProductToDelete(null)}
        />
      )}
    </div>
  );
};

export default DashboardPage;