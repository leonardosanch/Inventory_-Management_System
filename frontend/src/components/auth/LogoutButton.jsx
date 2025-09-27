// src/components/auth/LogoutButton.jsx
// Botón de logout que cumple con los requerimientos de la interfaz

import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const LogoutButton = ({ variant = 'default', showConfirmation = true }) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const { logout, user, isLoading } = useAuth();

  // Manejar click en logout
  const handleLogoutClick = () => {
    if (showConfirmation) {
      setShowConfirm(true);
    } else {
      performLogout();
    }
  };

  // Ejecutar logout
  const performLogout = () => {
    logout();
    setShowConfirm(false);
  };

  // Cancelar logout
  const cancelLogout = () => {
    setShowConfirm(false);
  };

  // Estilos según variante
  const getButtonStyles = () => {
    const baseStyles = "inline-flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
    
    switch (variant) {
      case 'header':
        return `${baseStyles} text-gray-700 hover:text-red-600 hover:bg-red-50 focus:ring-red-500`;
      case 'button':
        return `${baseStyles} text-white bg-red-600 hover:bg-red-700 focus:ring-red-500`;
      case 'minimal':
        return `${baseStyles} text-gray-500 hover:text-red-600`;
      default:
        return `${baseStyles} text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 focus:ring-red-500`;
    }
  };

  // Si no hay usuario autenticado, no mostrar nada
  if (!user) {
    return null;
  }

  return (
    <>
      {/* Botón principal de logout */}
      <button
        onClick={handleLogoutClick}
        disabled={isLoading}
        className={getButtonStyles()}
        title="Cerrar sesión"
      >
        {/* Icono de logout */}
        <svg
          className="w-4 h-4 mr-2"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
          />
        </svg>
        {variant === 'minimal' ? '' : 'Cerrar sesión'}
      </button>

      {/* Modal de confirmación */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm mx-4 shadow-xl">
            {/* Header del modal */}
            <div className="flex items-center mb-4">
              <div className="flex-shrink-0">
                <svg
                  className="w-6 h-6 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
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
                  Confirmar cierre de sesión
                </h3>
              </div>
            </div>

            {/* Contenido del modal */}
            <div className="mb-4">
              <p className="text-sm text-gray-600">
                ¿Estás seguro que deseas cerrar tu sesión? Tendrás que volver a iniciar sesión para acceder al sistema.
              </p>
              {user.username && (
                <p className="text-sm text-gray-500 mt-2">
                  Usuario actual: <span className="font-medium">{user.username}</span>
                </p>
              )}
            </div>

            {/* Botones del modal */}
            <div className="flex space-x-3 justify-end">
              <button
                onClick={cancelLogout}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancelar
              </button>
              <button
                onClick={performLogout}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default LogoutButton;