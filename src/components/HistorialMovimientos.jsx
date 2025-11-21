import React, { useState } from 'react';
import { FaFilter, FaDownload, FaSearch, FaArrowUp, FaArrowDown, FaExchangeAlt, FaCalendar } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useTransaction } from '../context/TransactionContext'; // Importar useTransaction

const HistorialMovimientos = () => {
  const { currentUser } = useAuth();
  const { movimientos } = useTransaction(); // Usar useTransaction en lugar de useOutletContext
  const [filtro, setFiltro] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');

  // Asegurarnos de que movimientos sea un array
  const movimientosSeguros = Array.isArray(movimientos) ? movimientos : [];

  // Filtrar movimientos
  const movimientosFiltrados = movimientosSeguros.filter((movimiento) => {
    // Filtro por tipo
    const coincideFiltro = filtro === 'todos' || movimiento.tipo === filtro;
    
    // Filtro por búsqueda
    const coincideBusqueda = 
      movimiento.descripcion.toLowerCase().includes(busqueda.toLowerCase()) ||
      (movimiento.cuentaDestino && movimiento.cuentaDestino.toLowerCase().includes(busqueda.toLowerCase())) ||
      (movimiento.usuarioDestino && movimiento.usuarioDestino.toLowerCase().includes(busqueda.toLowerCase())) || // Cambiar nombreDestinatario por usuarioDestino
      (movimiento.cuentaOrigen && movimiento.cuentaOrigen.toLowerCase().includes(busqueda.toLowerCase()));

    // Filtro por fecha
    let coincideFecha = true;
    if (fechaInicio && movimiento.fecha < fechaInicio) {
      coincideFecha = false;
    }
    if (fechaFin && movimiento.fecha > fechaFin) {
      coincideFecha = false;
    }

    return coincideFiltro && coincideBusqueda && coincideFecha;
  });

  // Obtener icono según el tipo
  const obtenerIcono = (tipo) => {
    switch (tipo) {
      case 'deposito':
        return <FaArrowUp className="text-green-400" />;
      case 'retiro':
        return <FaArrowDown className="text-red-400" />;
      case 'transferencia':
        return <FaExchangeAlt className="text-purple-400" />;
      default:
        return <FaExchangeAlt className="text-blue-300" />;
    }
  };

  // Obtener color según el tipo
  const obtenerColor = (tipo) => {
    switch (tipo) {
      case 'deposito':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'retiro':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'transferencia':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default:
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    }
  };

  // Formatear tipo
  const formatearTipo = (tipo) => {
    const tipos = {
      deposito: 'Depósito',
      retiro: 'Retiro',
      transferencia: 'Transferencia'
    };
    return tipos[tipo] || tipo;
  };

  // Calcular totales
  const calcularTotales = () => {
    const ingresos = movimientosFiltrados
      .filter(m => m.monto > 0)
      .reduce((sum, m) => sum + m.monto, 0);

    const gastos = movimientosFiltrados
      .filter(m => m.monto < 0)
      .reduce((sum, m) => sum + Math.abs(m.monto), 0);

    return { ingresos, gastos };
  };

  const { ingresos, gastos } = calcularTotales();

  // Función para exportar (simulada)
  const exportarHistorial = () => {
    alert('Funcionalidad de exportación en desarrollo. Se descargaría un PDF con el historial.');
  };

  // Limpiar filtros
  const limpiarFiltros = () => {
    setFiltro('todos');
    setBusqueda('');
    setFechaInicio('');
    setFechaFin('');
  };

  // Formatear fecha para mejor visualización
  const formatearFecha = (fecha) => {
    if (!fecha) return 'Fecha no disponible';
    
    // Si la fecha está en formato ISO (2024-01-15)
    if (fecha.includes('-')) {
      const [year, month, day] = fecha.split('-');
      return `${day}/${month}/${year}`;
    }
    
    // Si ya está en formato local (15/01/2024)
    return fecha;
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-slate-800/90 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-blue-600/50">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Historial de Movimientos</h1>
            <p className="text-blue-200">Revisa todas tus transacciones recientes</p>
          </div>
          <button
            onClick={exportarHistorial}
            className="flex items-center space-x-2 bg-gradient-to-r from-green-600 to-emerald-700 text-white px-4 py-2 rounded-xl hover:from-green-500 hover:to-emerald-600 transition-all duration-200 border border-green-500/30"
          >
            <FaDownload />
            <span>Exportar PDF</span>
          </button>
        </div>

        {/* Filtros y búsqueda */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
          {/* Barra de búsqueda */}
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-blue-200 mb-2">Buscar</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="text-blue-300" />
              </div>
              <input
                type="text"
                placeholder="Buscar en descripción, cuenta o nombre..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 bg-slate-700/50 border border-blue-500/30 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white placeholder-blue-300/50"
              />
            </div>
          </div>

          {/* Filtro por tipo */}
          <div>
            <label className="block text-sm font-medium text-blue-200 mb-2">Tipo</label>
            <select
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              className="w-full bg-slate-700/50 border border-blue-500/30 rounded-xl px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white"
            >
              <option value="todos" className="bg-slate-700">Todos los movimientos</option>
              <option value="deposito" className="bg-slate-700">Depósitos</option>
              <option value="retiro" className="bg-slate-700">Retiros</option>
              <option value="transferencia" className="bg-slate-700">Transferencias</option>
            </select>
          </div>

          {/* Botón limpiar */}
          <div className="flex items-end">
            <button
              onClick={limpiarFiltros}
              className="w-full bg-slate-700/50 text-blue-200 px-3 py-2 rounded-xl hover:bg-slate-600/50 transition duration-200 border border-blue-500/30 hover:border-blue-400/50"
            >
              Limpiar Filtros
            </button>
          </div>
        </div>

        {/* Filtros por fecha */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-blue-200 mb-2">Fecha desde</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaCalendar className="text-blue-300" />
              </div>
              <input
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 bg-slate-700/50 border border-blue-500/30 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-200 mb-2">Fecha hasta</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaCalendar className="text-blue-300" />
              </div>
              <input
                type="date"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 bg-slate-700/50 border border-blue-500/30 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white"
              />
            </div>
          </div>

          <div className="flex items-end">
            <div className="w-full bg-blue-500/20 border border-blue-500/30 rounded-xl p-3">
              <p className="text-blue-200 text-sm font-medium">Movimientos encontrados</p>
              <p className="text-2xl font-bold text-white">{movimientosFiltrados.length}</p>
            </div>
          </div>
        </div>

        {/* Estadísticas rápidas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-green-500/20 p-4 rounded-xl border border-green-500/30">
            <p className="text-green-200 text-sm font-medium">Total Ingresos</p>
            <p className="text-2xl font-bold text-white">
              ${ingresos.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-red-500/20 p-4 rounded-xl border border-red-500/30">
            <p className="text-red-200 text-sm font-medium">Total Egresos</p>
            <p className="text-2xl font-bold text-white">
              ${gastos.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-blue-500/20 p-4 rounded-xl border border-blue-500/30">
            <p className="text-blue-200 text-sm font-medium">Saldo Neto</p>
            <p className="text-2xl font-bold text-white">
              ${(ingresos - gastos).toLocaleString('es-ES', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        {/* Lista de movimientos */}
        <div className="bg-slate-700/50 rounded-xl border border-blue-500/30">
          {movimientosFiltrados.length > 0 ? (
            <div className="divide-y divide-blue-500/30">
              {movimientosFiltrados.map((movimiento) => (
                <div key={movimiento.id} className="p-4 hover:bg-slate-600/50 transition duration-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className={`p-3 rounded-xl border ${obtenerColor(movimiento.tipo)}`}>
                        {obtenerIcono(movimiento.tipo)}
                      </div>
                      <div>
                        <p className="font-medium text-white">{movimiento.descripcion}</p>
                        <div className="flex items-center space-x-4 text-sm text-blue-200 mt-1">
                          <span className="flex items-center space-x-1">
                            <FaCalendar className="text-blue-300" />
                            <span>{formatearFecha(movimiento.fecha)}</span>
                            {movimiento.hora && (
                              <span className="text-blue-300">• {movimiento.hora}</span>
                            )}
                          </span>
                          <span className={`px-2 py-1 rounded-md text-xs border ${obtenerColor(movimiento.tipo)}`}>
                            {formatearTipo(movimiento.tipo)}
                          </span>
                          {movimiento.cuentaDestino && (
                            <span className="text-xs">Cuenta: {movimiento.cuentaDestino}</span>
                          )}
                          {movimiento.usuarioDestino && ( //  Cambiar nombreDestinatario por usuarioDestino
                            <span className="text-xs">Destinatario: {movimiento.usuarioDestino}</span>
                          )}
                          {movimiento.cuentaOrigen && (
                            <span className="text-xs">Origen: {movimiento.cuentaOrigen}</span>
                          )}
                          {movimiento.metodo && (
                            <span className="text-xs">Método: {movimiento.metodo}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-bold ${
                        movimiento.monto > 0 ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {movimiento.monto > 0 ? '+' : ''}${Math.abs(movimiento.monto).toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-sm text-blue-200">
                        Saldo: ${movimiento.saldo?.toLocaleString('es-ES', { minimumFractionDigits: 2 }) || movimiento.saldoResultante?.toLocaleString('es-ES', { minimumFractionDigits: 2 }) || '0.00'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <FaSearch className="mx-auto text-blue-300 text-4xl mb-4" />
              <p className="text-blue-200 text-lg">No se encontraron movimientos</p>
              <p className="text-blue-300">Intenta con otros filtros o términos de búsqueda</p>
            </div>
          )}
        </div>

        {/* Información del total */}
        {movimientosFiltrados.length > 0 && (
          <div className="mt-4 p-4 bg-slate-700/50 border border-blue-500/30 rounded-xl">
            <div className="flex justify-between items-center">
              <span className="text-blue-200">
                Mostrando {movimientosFiltrados.length} de {movimientosSeguros.length} movimientos
              </span>
              <div className="text-right">
                <p className="text-sm text-blue-200">Saldo actual</p>
                <p className="text-xl font-bold text-green-400">
                  ${currentUser?.balance?.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HistorialMovimientos;