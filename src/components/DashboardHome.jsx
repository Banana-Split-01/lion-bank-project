import React, { useState } from 'react';
import { FaEye, FaEyeSlash, FaArrowUp, FaArrowDown, FaExchangeAlt, FaHistory, FaCreditCard } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTransaction } from '../context/TransactionContext';

const DashboardHome = () => {
  // Obtener datos directamente de los contextos
  const { currentUser } = useAuth();
  const { movimientos } = useTransaction();
  const [showBalance, setShowBalance] = useState(true);
  const navigate = useNavigate();

  // Valida que movimiento sea un array, evita undefinded y null
  const movimientosDashboard = Array.isArray(movimientos) ? movimientos : [];

  // Calcula ingresos totales
  const ingresos = movimientosDashboard 
    .filter(m => m.monto > 0)
    .reduce((sum, m) => sum + m.monto, 0);

  // Calcula gastos totales
  const gastos = movimientosDashboard 
    .filter(m => m.monto < 0)
    .reduce((sum, m) => sum + Math.abs(m.monto), 0);

  // Obtiene los ultimos 3 movimientos y ordenada con sort por fecha descendente y con slice limita a 3
  const ultimosMovimientos = [...movimientosDashboard]
    .sort((a, b) => {
      const timeA = a.timestamp || a.id || 0;
      const timeB = b.timestamp || b.id || 0;
      return timeB - timeA;
    })
    .slice(0, 3);

  const obtenerEstiloMovimiento = (movimiento) => {
    switch (movimiento.tipo) {
      case 'deposito':
        return {
          icono: FaArrowUp,
          colorFondo: 'bg-green-500/20',
          colorBorde: 'border-green-500/30',
          colorIcono: 'text-green-400',
          colorTexto: 'text-green-400',
          etiqueta: 'Depósito'
        };
      
      case 'retiro':
        return {
          icono: FaArrowDown,
          colorFondo: 'bg-red-500/20',
          colorBorde: 'border-red-500/30',
          colorIcono: 'text-red-400',
          colorTexto: 'text-red-400',
          etiqueta: 'Retiro'
        };
      
      case 'transferencia':
        return {
          icono: FaExchangeAlt,
          colorFondo: 'bg-purple-500/20',
          colorBorde: 'border-purple-500/30',
          colorIcono: 'text-purple-400',
          colorTexto: 'text-purple-400',
          etiqueta: 'Transferencia'
        };
      
      case 'compra':
        return {
          icono: FaCreditCard,
          colorFondo: 'bg-orange-500/20',
          colorBorde: 'border-orange-500/30',
          colorIcono: 'text-orange-400',
          colorTexto: 'text-orange-400',
          etiqueta: 'Compra'
        };
      
      default:
        const esPositivo = movimiento.monto > 0;
        return {
          icono: esPositivo ? FaArrowUp : FaArrowDown,
          colorFondo: esPositivo ? 'bg-green-500/20' : 'bg-red-500/20',
          colorBorde: esPositivo ? 'border-green-500/30' : 'border-red-500/30',
          colorIcono: esPositivo ? 'text-green-400' : 'text-red-400',
          colorTexto: esPositivo ? 'text-green-400' : 'text-red-400',
          etiqueta: esPositivo ? 'Ingreso' : 'Egreso'
        };
    }
  };

  const handleQuickAction = (section) => {
    navigate(`/dashboard/${section}`);
  };
  return (
    <div className="space-y-8 p-2">
      <div className="text-center md:text-left">
        <h1 className="text-3xl font-bold text-white mb-2">
          Bienvenido, {currentUser?.firstName || 'Usuario'}
        </h1>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800/90 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-blue-600/50 hover:transform hover:scale-[1.02] transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-blue-200 text-sm font-medium uppercase tracking-wide">Saldo Total</p>
              <div className="flex items-baseline space-x-3 mt-2">
                <span className="text-3xl font-bold text-white">
                  {showBalance ? `$${currentUser?.balance?.toLocaleString('es-MX', { minimumFractionDigits: 2 }) || '0.00'}` : '•••••'}
                </span>
                <button
                  onClick={() => setShowBalance(!showBalance)}
                  className="text-blue-300 hover:text-white transition-colors duration-200 p-1 rounded-lg hover:bg-white/10"
                >
                  {showBalance ? <FaEyeSlash className="text-sm" /> : <FaEye className="text-sm" />}
                </button>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-3 rounded-xl shadow-lg">
              <FaExchangeAlt className="text-white text-xl" />
            </div>
          </div>
          <div className="flex items-center space-x-2 text-green-400 text-sm">
            <FaArrowUp className="text-xs" />
            <span>+2.5% este mes</span>
          </div>
        </div>

        <div className="bg-slate-800/90 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-green-500/50 hover:transform hover:scale-[1.02] transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-blue-200 text-sm font-medium uppercase tracking-wide">Ingresos</p>
              <p className="text-3xl font-bold text-white mt-2">
                ${ingresos.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="bg-gradient-to-br from-green-600 to-emerald-700 p-3 rounded-xl shadow-lg">
              <FaArrowUp className="text-white text-xl" />
            </div>
          </div>
          <div className="text-blue-200 text-sm">Este mes</div>
        </div>

        <div className="bg-slate-800/90 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-red-500/50 hover:transform hover:scale-[1.02] transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-blue-200 text-sm font-medium uppercase tracking-wide">Gastos</p>
              <p className="text-3xl font-bold text-white mt-2">
                ${gastos.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="bg-gradient-to-br from-red-600 to-pink-700 p-3 rounded-xl shadow-lg">
              <FaArrowDown className="text-white text-xl" />
            </div>
          </div>
          <div className="text-blue-200 text-sm">Este mes</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-800/90 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-blue-600/50">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">Últimos Movimientos</h2>
            <span className="text-sm text-blue-200 bg-blue-500/20 px-3 py-1 rounded-full border border-blue-500/30">
              {ultimosMovimientos.length} movimientos
            </span>
          </div>
          
          <div className="space-y-4">
            {ultimosMovimientos.length > 0 ? (
              ultimosMovimientos.map((movimiento, index) => {
                const estilo = obtenerEstiloMovimiento(movimiento);
                const Icono = estilo.icono;
                const esPositivo = movimiento.monto > 0;
                const signo = esPositivo ? '+' : '';

                return (
                  <div 
                    key={movimiento.id || `movimiento-${index}`} 
                    className="flex items-center justify-between p-4 bg-slate-700/50 rounded-xl border border-slate-600/50 hover:border-blue-500/50 transition-all duration-200 group"
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`p-3 rounded-xl ${estilo.colorFondo} border ${estilo.colorBorde}`}>
                        <Icono className={`${estilo.colorIcono} text-lg`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-white truncate group-hover:text-blue-300 transition-colors duration-200">
                          {movimiento.descripcion}
                        </p>
                        <div className="flex items-center space-x-3 mt-1">
                          <span className="text-blue-200 text-sm">{movimiento.fecha}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${estilo.colorFondo} ${estilo.colorTexto} border ${estilo.colorBorde}`}>
                            {estilo.etiqueta}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className={`font-bold text-lg ${estilo.colorTexto}`}>
                        {signo}${Math.abs(movimiento.monto).toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-blue-200 text-xs">
                        Saldo: ${movimiento.saldo?.toLocaleString('es-ES', { minimumFractionDigits: 2 }) || '0.00'}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8">
                <div className="bg-slate-700/50 rounded-xl p-6 border border-slate-600/50">
                  <FaExchangeAlt className="text-blue-300 text-3xl mx-auto mb-3" />
                  <p className="text-blue-200">No hay movimientos recientes</p>
                  <p className="text-blue-300 text-sm mt-1">Realiza tu primera transacción</p>
                </div>
              </div>
            )}
          </div>

          {movimientosDashboard.length > 3 && (
            <div className="mt-6 text-center">
              <button 
                onClick={() => navigate('/dashboard/historial')}
                className="text-blue-300 hover:text-white font-medium text-sm flex items-center justify-center space-x-2 mx-auto bg-blue-600/20 hover:bg-blue-600/30 px-4 py-2 rounded-full border border-blue-500/30 hover:border-blue-400/50 transition-all duration-200"
              >
                <span>Ver todos los movimientos</span>
                <FaHistory className="text-sm" />
              </button>
            </div>
          )}
        </div>

        <div className="bg-slate-800/90 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-blue-600/50">
          <h2 className="text-xl font-bold text-white mb-6">Acciones Rápidas</h2>
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => handleQuickAction('depositar')}
              className="group p-5 bg-gradient-to-br from-green-600/10 to-emerald-700/10 border border-green-500/30 rounded-xl hover:from-green-600/20 hover:to-emerald-700/20 transition-all duration-300 hover:transform hover:scale-105"
            >
              <div className="bg-gradient-to-br from-green-600 to-emerald-700 p-3 rounded-lg w-12 h-12 mx-auto mb-3 shadow-lg group-hover:shadow-xl transition-all duration-300">
                <FaArrowUp className="text-white text-lg mx-auto" />
              </div>
              <p className="font-medium text-white group-hover:text-green-300 transition-colors duration-200">Depositar</p>
            </button>
            
            <button 
              onClick={() => handleQuickAction('retirar')}
              className="group p-5 bg-gradient-to-br from-red-600/10 to-pink-700/10 border border-red-500/30 rounded-xl hover:from-red-600/20 hover:to-pink-700/20 transition-all duration-300 hover:transform hover:scale-105"
            >
              <div className="bg-gradient-to-br from-red-600 to-pink-700 p-3 rounded-lg w-12 h-12 mx-auto mb-3 shadow-lg group-hover:shadow-xl transition-all duration-300">
                <FaArrowDown className="text-white text-lg mx-auto" />
              </div>
              <p className="font-medium text-white group-hover:text-red-300 transition-colors duration-200">Retirar</p>
            </button>
            
            <button 
              onClick={() => handleQuickAction('transferir')}
              className="group p-5 bg-gradient-to-br from-blue-600/10 to-indigo-700/10 border border-blue-500/30 rounded-xl hover:from-blue-600/20 hover:to-indigo-700/20 transition-all duration-300 hover:transform hover:scale-105"
            >
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-3 rounded-lg w-12 h-12 mx-auto mb-3 shadow-lg group-hover:shadow-xl transition-all duration-300">
                <FaExchangeAlt className="text-white text-lg mx-auto" />
              </div>
              <p className="font-medium text-white group-hover:text-blue-300 transition-colors duration-200">Transferir</p>
            </button>
            
            <button 
              onClick={() => handleQuickAction('historial')}
              className="group p-5 bg-gradient-to-br from-purple-600/10 to-violet-700/10 border border-purple-500/30 rounded-xl hover:from-purple-600/20 hover:to-violet-700/20 transition-all duration-300 hover:transform hover:scale-105"
            >
              <div className="bg-gradient-to-br from-purple-600 to-violet-700 p-3 rounded-lg w-12 h-12 mx-auto mb-3 shadow-lg group-hover:shadow-xl transition-all duration-300">
                <FaHistory className="text-white text-lg mx-auto" />
              </div>
              <p className="font-medium text-white group-hover:text-purple-300 transition-colors duration-200">Historial</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;