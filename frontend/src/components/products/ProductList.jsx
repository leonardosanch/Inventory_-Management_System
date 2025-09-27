// src/components/products/ProductList.jsx
// Dashboard responsive que muestra todos los productos del inventario

import { useState, useEffect } from 'react';
import { productsAPI } from '../../services/api';
import ProductCard from './ProductCard';

const ProductList = ({ onProductSelect, onProductEdit, onProductDelete, refreshTrigger }) => {
  // Estados del componente
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name'); // name, price, quantity
  const [sortOrder, setSortOrder] = useState('asc'); // asc, desc

  // Cargar productos al montar el componente
  useEffect(() => {
    fetchProducts();
  }, [refreshTrigger]);

  // Función para obtener productos del API
  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const data = await productsAPI.getAll();
      setProducts(data || []);
    } catch (error) {
      setError('Error al cargar los productos: ' + error.message);
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Filtrar productos por término de búsqueda
  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (product.description && product.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Ordenar productos filtrados
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];

    // Convertir a minúsculas para strings
    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }

    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  // Manejar cambio de ordenamiento
  const handleSortChange = (newSortBy) => {
    if (sortBy === newSortBy) {
      // Si es la misma columna, cambiar orden
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      // Si es columna diferente, usar orden ascendente
      setSortBy(newSortBy);
      setSortOrder('asc');
    }
  };

  // Componente de loading
  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Cargando productos...</p>
      </div>
    );
  }

  // Componente de error
  if (error) {
    return (
      <div className="text-center py-12">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
          <svg className="w-12 h-12 text-red-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <p className="text-red-800 font-medium mb-2">Error al cargar productos</p>
          <p className="text-red-600 text-sm mb-4">{error}</p>
          <button
            onClick={fetchProducts}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header con búsqueda y estadísticas */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          {/* Estadísticas */}
          <div className="flex items-center space-x-6">
            <div>
              <p className="text-2xl font-bold text-gray-900">{products.length}</p>
              <p className="text-sm text-gray-600">Total productos</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">
                {products.filter(p => p.quantity > 0).length}
              </p>
              <p className="text-sm text-gray-600">En stock</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">
                {products.filter(p => p.quantity === 0).length}
              </p>
              <p className="text-sm text-gray-600">Agotados</p>
            </div>
          </div>

          {/* Búsqueda */}
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <svg className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Controles de ordenamiento */}
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-gray-700">Ordenar por:</span>
          
          <button
            onClick={() => handleSortChange('name')}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              sortBy === 'name' 
                ? 'bg-blue-100 text-blue-700 border border-blue-300' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Nombre {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
          
          <button
            onClick={() => handleSortChange('price')}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              sortBy === 'price' 
                ? 'bg-blue-100 text-blue-700 border border-blue-300' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Precio {sortBy === 'price' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
          
          <button
            onClick={() => handleSortChange('quantity')}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              sortBy === 'quantity' 
                ? 'bg-blue-100 text-blue-700 border border-blue-300' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Stock {sortBy === 'quantity' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
        </div>
      </div>

      {/* Lista de productos */}
      {sortedProducts.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm ? 'No se encontraron productos' : 'No hay productos en el inventario'}
          </h3>
          <p className="text-gray-600">
            {searchTerm 
              ? `No hay productos que coincidan con "${searchTerm}"`
              : 'Comienza agregando tu primer producto al inventario'
            }
          </p>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
            >
              Limpiar búsqueda
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sortedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onProductSelect}
              onEdit={onProductEdit}
              onDelete={onProductDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductList;