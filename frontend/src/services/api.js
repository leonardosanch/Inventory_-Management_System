// src/services/api.js
// Servicio para comunicarse con el backend FastAPI

const API_BASE_URL = 'http://localhost:8500/api/v1';

// Función helper para manejar respuestas HTTP
const handleResponse = async (response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

// Función helper para obtener headers con autenticación
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
};

// Función helper para obtener headers con autenticación (sin Content-Type para FormData)
const getAuthHeadersForFiles = () => {
  const token = localStorage.getItem('token');
  return {
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
};

// ===== AUTENTICACIÓN =====

export const authAPI = {
  // Login - obtener JWT token
  login: async (username, password) => {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);

    const response = await fetch(`${API_BASE_URL}/auth/token`, {
      method: 'POST',
      body: formData,
    });

    return handleResponse(response);
  },

  // Registro de nuevo usuario
  register: async (username, email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username,
        email,
        password,
      }),
    });

    return handleResponse(response);
  },
};

// ===== PRODUCTOS =====

export const productsAPI = {
  // Obtener todos los productos (READ)
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/products/`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    return handleResponse(response);
  },

  // Obtener un producto específico (READ)
  getById: async (productId) => {
    const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    return handleResponse(response);
  },

  // Crear nuevo producto (CREATE)
  create: async (productData) => {
    const response = await fetch(`${API_BASE_URL}/products/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(productData),
    });

    return handleResponse(response);
  },

  // Actualizar producto existente (UPDATE)
  update: async (productId, productData) => {
    const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(productData),
    });

    return handleResponse(response);
  },

  // Eliminar producto (DELETE)
  delete: async (productId) => {
    const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    // DELETE puede retornar 204 (No Content) sin JSON
    if (response.status === 204) {
      return { success: true };
    }

    return handleResponse(response);
  },

  // Subir imagen de producto
  uploadImage: async (productId, file) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/products/${productId}/image`, {
      method: 'POST',
      headers: getAuthHeadersForFiles(),
      body: formData,
    });

    return handleResponse(response);
  },

  // Obtener imagen de producto
  getImageUrl: (productId) => {
    const token = localStorage.getItem('token');
    return `${API_BASE_URL}/products/${productId}/image?token=${token}`;
  },

  // Eliminar imagen de producto
  deleteImage: async (productId) => {
    const response = await fetch(`${API_BASE_URL}/products/${productId}/image`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    return handleResponse(response);
  },

  // Reemplazar imagen de producto
  replaceImage: async (productId, file) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/products/${productId}/image`, {
      method: 'PUT',
      headers: getAuthHeadersForFiles(),
      body: formData,
    });

    return handleResponse(response);
  },
};

// ===== UTILIDADES =====

export const apiUtils = {
  // Verificar si el usuario está autenticado
  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    return !!token;
  },

  // Obtener token del localStorage
  getToken: () => {
    return localStorage.getItem('token');
  },

  // Guardar token en localStorage
  setToken: (token) => {
    localStorage.setItem('token', token);
  },

  // Remover token (logout)
  removeToken: () => {
    localStorage.removeItem('token');
  },
};

// Exportación por defecto con todas las APIs
export default {
  auth: authAPI,
  products: productsAPI,
  utils: apiUtils,
};