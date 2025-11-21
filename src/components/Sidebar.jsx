import React from 'react';
import { 
  FaHome, 
  FaMoneyBillWave, 
  FaExchangeAlt, 
  FaHistory, 
  FaSignOutAlt,
  FaUser
} from 'react-icons/fa';
import { GiLion, GiReceiveMoney } from 'react-icons/gi';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = ( ) => {

  const { onLogout, currentUser} = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const Logout = () => {
    onLogout();
    navigate('/');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <div className="w-64 bg-slate-900 text-white h-screen flex flex-col shadow-2xl border-r border-blue-700/50">
      {/* Header del Sidebar */}
      <div className="p-6 border-b border-blue-700/50 bg-slate-800/90">
        <div className="flex items-center space-x-3">
          <div className="bg-white rounded-full p-2 shadow-lg">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-full p-2">
              <GiLion className="text-white text-lg" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Lion Bank</h1>
            <p className="text-blue-200 text-sm">Banca en Línea</p>
          </div>
        </div>
      </div>

      {/* Menú de navegación */}
      <nav className="flex-1 p-4">
        <ol className="space-y-2">
          {/* Item 1 - Dashboard */}
          <li>
            <Link
              to="/dashboard"
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive('/dashboard')
                  ? 'bg-blue-600 text-white shadow-lg border border-blue-500'
                  : 'text-blue-200 hover:bg-blue-600/50 hover:text-white hover:shadow-md'
              }`}
            >
              <FaHome className={`text-lg ${isActive('/dashboard') ? 'text-white' : 'text-blue-300'}`} />
              <span className="font-medium">Dashboard</span>
            </Link>
          </li>

          {/* Item 2 - Depositar */}
          <li>
            <Link
              to="/dashboard/depositar"
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive('/dashboard/depositar')
                  ? 'bg-blue-600 text-white shadow-lg border border-blue-500'
                  : 'text-blue-200 hover:bg-blue-600/50 hover:text-white hover:shadow-md'
              }`}
            >
              <FaMoneyBillWave className={`text-lg ${isActive('/dashboard/depositar') ? 'text-white' : 'text-blue-300'}`} />
              <span className="font-medium">Depositar</span>
            </Link>
          </li>

          {/* Item 3 - Retirar */}
          <li>
            <Link
              to="/dashboard/retirar"
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive('/dashboard/retirar')
                  ? 'bg-blue-600 text-white shadow-lg border border-blue-500'
                  : 'text-blue-200 hover:bg-blue-600/50 hover:text-white hover:shadow-md'
              }`}
            >
              <GiReceiveMoney className={`text-lg ${isActive('/dashboard/retirar') ? 'text-white' : 'text-blue-300'}`} />
              <span className="font-medium">Retirar</span>
            </Link>
          </li>

          {/* Item 4 - Transferir */}
          <li>
            <Link
              to="/dashboard/transferir"
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive('/dashboard/transferir')
                  ? 'bg-blue-600 text-white shadow-lg border border-blue-500'
                  : 'text-blue-200 hover:bg-blue-600/50 hover:text-white hover:shadow-md'
              }`}
            >
              <FaExchangeAlt className={`text-lg ${isActive('/dashboard/transferir') ? 'text-white' : 'text-blue-300'}`} />
              <span className="font-medium">Transferir</span>
            </Link>
          </li>

          {/* Item 5 - Historial de Movimientos */}
          <li>
            <Link
              to="/dashboard/historial"
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive('/dashboard/historial')
                  ? 'bg-blue-600 text-white shadow-lg border border-blue-500'
                  : 'text-blue-200 hover:bg-blue-600/50 hover:text-white hover:shadow-md'
              }`}
            >
              <FaHistory className={`text-lg ${isActive('/dashboard/historial') ? 'text-white' : 'text-blue-300'}`} />
              <span className="font-medium">Historial de Movimientos</span>
            </Link>
          </li>

          {/* Item 6 - Contactos */}
          <li>
            <Link
              to="/dashboard/contactos"
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive('/dashboard/contactos')
                  ? 'bg-blue-600 text-white shadow-lg border border-blue-500'
                  : 'text-blue-200 hover:bg-blue-600/50 hover:text-white hover:shadow-md'
              }`}
            >
              <FaUser className={`text-lg ${isActive('/dashboard/contactos') ? 'text-white' : 'text-blue-300'}`} />
              <span className="font-medium">Contactos</span>
            </Link>
          </li>
        </ol>
      </nav>

      {/* Footer del Sidebar */}
      <div className="p-4 border-t border-blue-700/50 bg-slate-800/90">
        {/* Tarjeta de saldo */}
        <div className="mb-4 p-3 bg-slate-900/70 rounded-lg border border-blue-600/50 shadow-md">
          <p className="text-blue-200 text-sm font-medium">Saldo disponible</p>
          <p className="text-white text-xl font-bold">
            ${currentUser?.balance?.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
          </p>
        </div>
        
        {/* Botón de cerrar sesión */}
        <button
          onClick={Logout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-blue-200 hover:bg-red-600 hover:text-white hover:shadow-md transition-all duration-200 border border-blue-600/50 hover:border-red-500"
        >
          <FaSignOutAlt className="text-blue-300 group-hover:text-white" />
          <span className="font-medium">Cerrar Sesión</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;