import React from 'react';
import { useLocation, Outlet } from 'react-router-dom'; 
import Sidebar from './Sidebar';
import { FaUser } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext.jsx';
import { useTransaction } from '../context/TransactionContext.jsx';

const DashboardLayout = () => {
  const { onLogout } = useAuth();
  const { userData } = useTransaction();
  const location = useLocation();

  // Funciones para obtener el título y subtítulo de la página según la ruta
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Dashboard Principal';
    if (path === '/dashboard/depositar') return 'Realizar Depósito';
    if (path === '/dashboard/retirar') return 'Realizar Retiro';
    if (path === '/dashboard/transferir') return 'Transferir Fondos';
    if (path === '/dashboard/historial') return 'Historial de Movimientos';
    if (path === '/dashboard/contactos') return 'Contactos';
    return 'Dashboard';
  };

  const getPageSubtitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Resumen de tu actividad financiera';
    if (path === '/dashboard/depositar') return 'Agrega fondos a tu cuenta';
    if (path === '/dashboard/retirar') return 'Retira fondos de tu cuenta';
    if (path === '/dashboard/transferir') return 'Transfiere dinero a otros usuarios';
    if (path === '/dashboard/historial') return 'Consulta todos tus movimientos';
    if (path === '/dashboard/contactos') return 'Gestiona tus contactos';
    return 'Panel de control bancario';
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <Sidebar currentUser={userData} onLogout={onLogout} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-slate-800/90 backdrop-blur-lg border-b border-blue-700/50 shadow-2xl">
          <div className="flex justify-between items-center px-8 py-6">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                {getPageTitle()}
              </h1>
              <p className="text-blue-200 text-lg">
                {getPageSubtitle()}
              </p>
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-4 pl-4 border-l border-blue-600/50">
                <div className="text-right">
                  <p className="text-white font-semibold text-lg">
                    {userData?.firstName} {userData?.lastName}
                  </p>
                  <p className="text-blue-200 text-sm">
                    {userData?.accountNumber}
                  </p>
                  <p className="text-blue-300 text-xs font-medium">
                    {userData?.accountType}
                  </p>
                </div>
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-full blur-md opacity-75"></div>
                  <div className="relative w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-full flex items-center justify-center shadow-lg border border-blue-400/50">
                    <FaUser className="text-white text-lg" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet /> 
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;