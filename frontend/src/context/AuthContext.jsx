// src/context/AuthContext.jsx
// Context para manejar el estado de autenticación en toda la app

import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, apiUtils } from '../services/api';

// Crear el contexto
const AuthContext = createContext();

// Custom hook para usar el contexto de autenticación
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de AuthProvider');
  }
  return context;
};

// Provider component que envuelve la app
export const AuthProvider = ({ children }) => {
  // Estados del contexto
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Verificar autenticación al cargar la app
  useEffect(() => {
    const checkAuthStatus = () => {
      const token = apiUtils.getToken();
      if (token) {
        setIsAuthenticated(true);
        // En una app real, podrías decodificar el JWT para obtener info del usuario
        // Por ahora, solo marcamos como autenticado
        setUser({ token });
      }
      setIsLoading(false);
    };

    checkAuthStatus();
  }, []);

  // Función para hacer login
  const login = async (username, password) => {
    try {
      setIsLoading(true);
      setError(null);

      // Llamar al API de login
      const response = await authAPI.login(username, password);

      // Guardar token en localStorage
      apiUtils.setToken(response.access_token);

      // Actualizar estado
      setUser({ username, token: response.access_token });
      setIsAuthenticated(true);

      return { success: true };
    } catch (error) {
      setError(error.message);
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Función para hacer registro
  const register = async (username, email, password) => {
    try {
      setIsLoading(true);
      setError(null);

      // Llamar al API de registro
      await authAPI.register(username, email, password);

      // Después del registro exitoso, hacer login automático
      const loginResult = await login(username, password);
      return loginResult;
    } catch (error) {
      setError(error.message);
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Función para hacer logout
  const logout = () => {
    // Remover token del localStorage
    apiUtils.removeToken();

    // Limpiar estado
    setUser(null);
    setIsAuthenticated(false);
    setError(null);
  };

  // Función para limpiar errores
  const clearError = () => {
    setError(null);
  };

  // Valor del contexto que se compartirá
  const contextValue = {
    // Estado
    user,
    isAuthenticated,
    isLoading,
    error,

    // Funciones
    login,
    register,
    logout,
    clearError,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;