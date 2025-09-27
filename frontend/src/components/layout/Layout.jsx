// src/components/layout/Layout.jsx
// Layout principal que envuelve todas las páginas autenticadas

import Header from './Header';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <Header />
      
      {/* Contenido principal */}
      <main className="flex-1">
        {children}
      </main>
      
      {/* Footer (opcional) */}
      <footer className="bg-white border-t border-gray-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center space-y-2 sm:space-y-0">
            {/* Información del sistema */}
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <span>© 2024 Inventory Management System</span>
              <span className="hidden sm:inline">•</span>
              <span className="hidden sm:inline">Versión 1.0.0</span>
            </div>
            
            {/* Links del footer */}
            <div className="flex items-center space-x-4 text-sm">
              <button className="text-gray-600 hover:text-blue-600 transition-colors">
                Documentación
              </button>
              <span className="text-gray-400">•</span>
              <button className="text-gray-600 hover:text-blue-600 transition-colors">
                Soporte
              </button>
              <span className="text-gray-400">•</span>
              <button className="text-gray-600 hover:text-blue-600 transition-colors">
                API
              </button>
            </div>
          </div>
          
          {/* Información técnica */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex flex-col sm:flex-row justify-between items-center text-xs text-gray-500 space-y-1 sm:space-y-0">
              <div className="flex items-center space-x-4">
                <span>Desarrollado con FastAPI + React</span>
                <span className="hidden sm:inline">•</span>
                <span className="hidden sm:inline">Powered by Vite + Tailwind CSS</span>
              </div>
              
              {/* Status del sistema */}
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Sistema funcionando correctamente</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;