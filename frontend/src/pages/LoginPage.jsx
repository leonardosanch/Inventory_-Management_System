// src/pages/LoginPage.jsx
// Página de autenticación con login y registro

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoginForm from '../components/auth/LoginForm';
import RegisterForm from '../components/auth/RegisterForm';

const LoginPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);

  // Redirigir al dashboard si ya está autenticado
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  // Manejar login/registro exitoso
  const handleAuthSuccess = () => {
    navigate('/dashboard', { replace: true });
  };

  // Alternar entre login y registro
  const toggleMode = () => {
    setIsRegistering(!isRegistering);
  };

  // Mostrar loading si está verificando autenticación
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando autenticación...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Header de la página */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-8">
        <div className="mx-auto w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
          <svg
            className="w-8 h-8 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
            />
          </svg>
        </div>
        
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
          Inventory Management
        </h1>
        <p className="text-lg text-gray-600">
          Sistema de Gestión de Inventario
        </p>
      </div>

      {/* Contenedor del formulario */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {isRegistering ? (
          <RegisterForm onSuccess={handleAuthSuccess} />
        ) : (
          <LoginForm onLoginSuccess={handleAuthSuccess} />
        )}

        {/* Toggle entre login y registro */}
        <div className="mt-6 text-center">
          <button
            onClick={toggleMode}
            className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            {isRegistering ? (
              <>¿Ya tienes cuenta? Inicia sesión</>
            ) : (
              <>¿No tienes cuenta? Regístrate</>
            )}
          </button>
        </div>
      </div>

      {/* Footer informativo */}
      <div className="mt-8 text-center">
        <div className="bg-white/50 backdrop-blur-sm rounded-lg p-4 mx-auto max-w-md">
          <h3 className="text-sm font-medium text-gray-700 mb-2">
            ¿Cómo usar el sistema?
          </h3>
          <ul className="text-xs text-gray-600 space-y-1">
            <li>• {isRegistering ? 'Crea tu cuenta' : 'Inicia sesión'} con tu usuario y contraseña</li>
            <li>• Gestiona tu inventario de productos</li>
            <li>• Crea, edita y elimina productos fácilmente</li>
            <li>• Mantén control total de tu stock</li>
          </ul>
        </div>
      </div>

      {/* Footer de la página */}
      <footer className="mt-12 text-center">
        <div className="text-sm text-gray-500">
          <p>© 2024 Inventory Management System</p>
          <p className="mt-1">Desarrollado con FastAPI + React</p>
        </div>
      </footer>
    </div>
  );
};

export default LoginPage;