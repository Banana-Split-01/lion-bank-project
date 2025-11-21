import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import DashboardHome from './DashboardHome';
import Depositar from './Depositar';
import Retirar from './Retirar';
import Transferir from './Transferir';
import HistorialMovimientos from './HistorialMovimientos';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {

  const {currentUser, onLogout} = useAuth();

  // Estado para la sección activa y datos del usuario
  const [activeSection, setActiveSection] = useState('dashboard');
  // Estado para los datos del usuario y movimientos
  const [userData, setUserData] = useState(currentUser);
  const [movimientos, setMovimientos] = useState([]);

  // Función para agregar nuevo movimiento
  const agregarMovimiento = (nuevoMovimiento) => {
    const movimiento = {
      id: Date.now(),
      fecha: new Date().toISOString().split('T')[0],
      saldo: userData.balance,
      ...nuevoMovimiento
    };
    
    setMovimientos(prev => [movimiento, ...prev]);
    
    // Actualizar saldo del usuario
    if (nuevoMovimiento.tipo === 'deposito') {
      setUserData(prev => ({
        ...prev,
        balance: prev.balance + nuevoMovimiento.monto
      }));
    } else {
      setUserData(prev => ({
        ...prev,
        balance: prev.balance - nuevoMovimiento.monto
      }));
    }
  };

  // Renderizar sección activa
  const renderActiveSection = () => {
    const commonProps = {
      currentUser: userData,
      movimientos,
      onTransaction: agregarMovimiento
    };
    // Renderizar componente basado en la sección activa

    switch (activeSection) {
      case 'dashboard':
        return <DashboardHome {...commonProps} />;
      case 'depositar':
        return <Depositar {...commonProps} />;
      case 'retirar':
        return <Retirar {...commonProps} />;
      case 'transferir':
        return <Transferir {...commonProps} />;
      case 'historial':
        return <HistorialMovimientos {...commonProps} />;
      default:
        return <DashboardHome {...commonProps} />;
    }
  };

  // Obtener título basado en la sección activa
  const getPageTitle = () => {
    switch (activeSection) {
      case 'dashboard': return 'Dashboard Principal';
      case 'depositar': return 'Realizar Depósito';
      case 'retirar': return 'Realizar Retiro';
      case 'transferir': return 'Transferir Fondos';
      case 'historial': return 'Historial de Movimientos';
      default: return 'Dashboard';
    }
  };

  // Obtener subtítulo basado en la sección activa
  const getPageSubtitle = () => {
    switch (activeSection) {
      case 'dashboard': return 'Resumen de tu actividad financiera';
      case 'depositar': return 'Agrega fondos a tu cuenta';
      case 'retirar': return 'Retira fondos de tu cuenta';
      case 'transferir': return 'Transfiere dinero a otros usuarios';
      case 'historial': return 'Consulta todos tus movimientos';
      default: return 'Panel de control bancario';
    }
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Sidebar */}
      <Sidebar 
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        currentUser={userData}
        onLogout={onLogout}
      />
      
      {/* Contenido principal */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header mejorado */}
        <header className="bg-gray-800/90 backdrop-blur-lg border-b border-gray-700 shadow-2xl">
          <div className="flex justify-between items-center px-8 py-6">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                {getPageTitle()}
              </h1>
              <p className="text-gray-400 text-lg">
                {getPageSubtitle()}
              </p>
            </div>
            
            <div className="text-right">
              <div className="flex items-center space-x-6">
                {/* Información de cuenta */}
                <div className="text-right">
                  <p className="text-gray-400 text-sm font-medium">
                    {userData?.accountType} • Último acceso: {userData?.lastLogin}
                  </p>
                  <p className="text-2xl font-bold text-white mt-1">
                    ${userData?.balance?.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                
                {/* Indicador de estado */}
                <div className="flex items-center space-x-2 px-4 py-2 bg-gray-700/50 rounded-lg border border-gray-600">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-gray-300 text-sm font-medium">En línea</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Contenido de la sección activa */}
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">
            {renderActiveSection()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;