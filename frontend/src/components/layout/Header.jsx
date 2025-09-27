// src/components/layout/Header.jsx
// Header de navegación con branding y logout

import { useAuth } from '../../context/AuthContext';
import LogoutButton from '../auth/LogoutButton';

const Header = () => {
  const { user, isAuthenticated } = useAuth();

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo y branding */}
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              {/* Icono del logo */}
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                <svg
                  className="w-5 h-5 text-white"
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
              
              {/* Título del sistema */}
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Inventory Management
                </h1>
                <p className="text-xs text-gray-500 hidden sm:block">
                  Sistema de Gestión de Inventario
                </p>
              </div>
            </div>
          </div>

          {/* Navegación y usuario */}
          <div className="flex items-center space-x-4">
            {/* Información del usuario */}
            {isAuthenticated && user && (
              <div className="hidden md:flex items-center space-x-3">
                {/* Avatar del usuario */}
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-gray-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
                
                {/* Información del usuario */}
                <div className="text-sm">
                  <p className="font-medium text-gray-900">
                    {user.username || 'Usuario'}
                  </p>
                  <p className="text-gray-500">
                    Administrador
                  </p>
                </div>
              </div>
            )}

            {/* Botón de logout */}
            {isAuthenticated && (
              <div className="flex items-center">
                <LogoutButton variant="header" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navegación secundaria (breadcrumbs o acciones rápidas) */}
      <div className="bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-12">
            {/* Breadcrumbs o navegación */}
            <nav className="flex items-center space-x-2 text-sm">
              <span className="text-gray-500">
                <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2" />
                </svg>
                Dashboard
              </span>
              <span className="text-gray-400">/</span>
              <span className="text-blue-600 font-medium">
                Inventario
              </span>
            </nav>

            {/* Enlaces rápidos */}
            <div className="hidden sm:flex items-center space-x-4 text-sm">
              <button className="text-gray-600 hover:text-blue-600 transition-colors">
                <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Exportar
              </button>
              
              <button className="text-gray-600 hover:text-blue-600 transition-colors">
                <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                </svg>
                Configuración
              </button>
              
              <button className="text-gray-600 hover:text-blue-600 transition-colors">
                <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Ayuda
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;