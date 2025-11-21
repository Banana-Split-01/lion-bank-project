import React, { useState } from 'react';
import { FaWallet, FaExclamationTriangle } from 'react-icons/fa';
import { GiReceiveMoney } from 'react-icons/gi';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';
import { useTransaction } from '../context/TransactionContext'; //  Importar useTransaction

const Retirar = () => {
  //  Obtener del TransactionContext en lugar de useOutletContext
  const { onTransaction, transactionLoading, transactionError } = useTransaction();
  const { currentUser } = useAuth();
  
  //Hook de navegacion
  const navigate = useNavigate();
  //Estado del formulario
  const [formData, setFormData] = useState({
    monto: '',
    metodo: 'efectivo',
    descripcion: '',
    cuentaDestino: ''
  });
  const [error, setError] = useState('');
  //  Ya no necesitas isLoading state porque tienes transactionLoading del contexto

  //Maneja el envio del formulario
  const handleSubmit = async (e) => { //  Hacer async
    e.preventDefault();
    setError('');

    const monto = parseFloat(formData.monto);
    
    // Validaciones
    if (monto <= 0) {
      setError('El monto debe ser mayor a 0');
      return;
    }

    if (monto > currentUser.balance) {
      setError('Fondos insuficientes. Tu saldo actual es insuficiente para realizar este retiro.');
      return;
    }

    if (monto > 15000 && formData.metodo === 'efectivo') {
      setError('El limite para retirar es de 15000 por dia, por favor reduzca la cantidad');
      return;
    }

    const retiro = {
      tipo: 'retiro',
      monto: monto, // NO necesita ser negativo, el servicio se encarga
      descripcion: formData.descripcion || `Retiro via ${formData.metodo}`,
      metodo: formData.metodo,
      cuentaDestino: formData.cuentaDestino
    };

    try {
      const resultado = await onTransaction(retiro); // Usar onTransaction del contexto
      
      if (resultado === false) {
        setError('No se pudo completar el retiro. Intenta nuevamente.');
        return;
      }

      // Resetea el form
      setFormData({
        monto: '',
        metodo: 'efectivo',
        descripcion: '',
        cuentaDestino: ''
      });

      Swal.fire({
        title: "¡Retiro Exitoso!",
        text: `Se han retirado $${monto.toLocaleString('es-ES', { minimumFractionDigits: 2 })} de tu cuenta`,
        icon: "success",
        iconColor: "#10B981",
        draggable: true,
        background: "#1e293b",
        color: "#f1f5f9",
        confirmButtonColor: "#10B981",
        confirmButtonText: "Continuar"
      });
      
      //  No necesitas navegar a la misma página
      // navigate('/dashboard/retirar'); //  Esto es innecesario

    } catch (err) {
      setError('Error inesperado: ' + err.message);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    // Limpiar error cuando el usuario empiece a escribir
    if (error) setError('');
  };

  const montosRapidos = [100, 500, 1000, 2000, 5000];

  // Calcular comisión (2% para transferencias, 0% para efectivo)
  const calcularComision = () => {
    if (!formData.monto) return 0;
    const monto = parseFloat(formData.monto);
    return formData.metodo === 'transferencia' ? monto * 0.02 : 0;
  };

  // Calcular total a retirar (monto + comisión)
  const calcularTotal = () => {
    if (!formData.monto) return 0;
    const monto = parseFloat(formData.monto);
    return monto + calcularComision();
  };

  const calcularNuevoSaldo = () => {
    if (!formData.monto) return currentUser?.balance || 0;
    return (currentUser?.balance || 0) - calcularTotal();
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-slate-800/90 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-blue-600/50">
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-red-500/20 p-3 rounded-xl border border-red-500/30">
            <GiReceiveMoney className="text-red-400 text-2xl" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Realizar Retiro</h1>
            <p className="text-blue-200">Retira fondos de tu cuenta Lion Bank</p>
          </div>
        </div>

        {/* Información de saldo */}
        <div className="bg-blue-500/20 border border-blue-500/30 rounded-xl p-4 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-blue-200 font-medium">Saldo disponible</p>
              <p className="text-2xl font-bold text-white">
                ${currentUser?.balance?.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-blue-200 text-sm">Límite diario: $15,000</p>
              <p className="text-blue-200 text-sm">Retiros hoy: $0</p>
            </div>
          </div>
        </div>

        {/* Mensaje de error */}
        {(error || transactionError) && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 text-red-200 rounded-xl flex items-start">
            <FaExclamationTriangle className="mr-3 mt-0.5 flex-shrink-0 text-red-400" />
            <span className="text-sm">{error || transactionError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Monto */}
          <div>
            <label className="block text-sm font-medium text-blue-200 mb-2">
              Monto a Retirar
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-blue-300">$</span>
              </div>
              <input
                type="number"
                name="monto"
                value={formData.monto}
                onChange={handleChange}
                step="0.01"
                min="0.01"
                max={currentUser?.balance}
                className="block w-full pl-10 pr-3 py-3 bg-slate-700/50 border border-blue-500/30 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 text-white placeholder-blue-300/50 disabled:opacity-50"
                placeholder="0.00"
                required
                disabled={transactionLoading} //  Deshabilitar durante carga
              />
            </div>
          </div>

          {/* Montos rápidos */}
          <div>
            <label className="block text-sm font-medium text-blue-200 mb-2">
              Montos Rápidos
            </label>
            <div className="grid grid-cols-5 gap-2">
              {montosRapidos.map((monto) => (
                <button
                  key={monto}
                  type="button"
                  onClick={() => setFormData({ ...formData, monto: monto.toString() })}
                  disabled={transactionLoading} //  Deshabilitar durante carga
                  className="px-3 py-2 bg-slate-700/50 border border-blue-500/30 rounded-xl hover:border-red-500 hover:bg-red-500/20 transition duration-200 text-blue-200 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ${monto}
                </button>
              ))}
            </div>
          </div>

          {/* Método de retiro */}
          <div>
            <label className="block text-sm font-medium text-blue-200 mb-2">
              Método de Retiro
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="relative flex cursor-pointer">
                <input
                  type="radio"
                  name="metodo"
                  value="efectivo"
                  checked={formData.metodo === 'efectivo'}
                  onChange={handleChange}
                  className="sr-only"
                  disabled={transactionLoading} //  Deshabilitar durante carga
                />
                <div className={`flex items-center space-x-3 p-3 min-w-40 border-2 rounded-xl w-full transition-all duration-200 ${
                  formData.metodo === 'efectivo' 
                    ? 'border-red-500 bg-red-500/20' 
                    : 'border-blue-500/30 bg-slate-700/50 hover:border-red-500/50'
                } ${transactionLoading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  <FaWallet className={`text-xl ${
                    formData.metodo === 'efectivo' ? 'text-red-400' : 'text-blue-300'
                  }`} />
                  <div>
                    <p className={`font-medium ${
                      formData.metodo === 'efectivo' ? 'text-white' : 'text-blue-200'
                    }`}>Efectivo</p>
                    <p className={`text-sm ${
                      formData.metodo === 'efectivo' ? 'text-red-300' : 'text-blue-300'
                    }`}>En Cajero</p>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-sm font-medium text-blue-200 mb-2">
              Descripción (Opcional)
            </label>
            <input
              type="text"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              className="block w-full px-3 py-3 bg-slate-700/50 border border-blue-500/30 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 text-white placeholder-blue-300/50 disabled:opacity-50"
              placeholder="Ej: Retiro para gastos personales"
              disabled={transactionLoading} //  Deshabilitar durante carga
            />
          </div>

          {/* Resumen del retiro */}
          <div className="bg-slate-700/50 rounded-xl p-4 border border-red-500/30">
            <h3 className="font-medium text-white mb-3">Resumen del Retiro</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-blue-200">Monto a retirar:</span>
                <span className="font-medium text-white">
                  ${formData.monto ? parseFloat(formData.monto).toLocaleString('es-ES', { minimumFractionDigits: 2 }) : '0.00'}
                </span>
              </div>
              
              {formData.metodo === 'transferencia' && (
                <div className="flex justify-between">
                  <span className="text-blue-200">Comisión (2%):</span>
                  <span className="font-medium text-red-400">
                    -${calcularComision().toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              
              <div className="flex justify-between border-t border-red-500/30 pt-2">
                <span className="text-white font-medium">Total a retirar:</span>
                <span className="font-bold text-red-400">
                  -${calcularTotal().toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                </span>
              </div>
              
              <div className="flex justify-between border-t border-red-500/30 pt-2">
                <span className="text-white font-medium">Nuevo saldo:</span>
                <span className="font-bold text-green-400">
                  ${calcularNuevoSaldo().toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          {/* Información importante */}
          <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-xl p-4">
            <h4 className="font-medium text-yellow-200 mb-2 flex items-center">
              <FaExclamationTriangle className="mr-2 text-yellow-300" />
              Información importante
            </h4>
            <ul className="text-yellow-200 text-sm space-y-1">
              <li>• Los retiros en efectivo están disponibles en cualquier sucursal Lion Bank</li>
              <li>• Las transferencias se procesan en un plazo de 24 horas hábiles</li>
              <li>• Límite diario de retiro: $15,000 USD</li>
              {formData.metodo === 'transferencia' && (
                <li>• Comisión del 2% aplica para transferencias a otras cuentas</li>
              )}
            </ul>
          </div>

          {/* Botón de envío */}
          <button
            type="submit"
            disabled={!formData.monto || parseFloat(formData.monto) <= 0 || calcularTotal() > currentUser?.balance || transactionLoading}
            className="w-full bg-gradient-to-r from-red-600 to-pink-700 text-white py-3 px-4 rounded-xl font-medium hover:from-red-500 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-slate-800 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] border border-red-500/30"
          >
            {transactionLoading ? ( // ✅ Usar transactionLoading del contexto
              <div className="flex items-center justify-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Procesando...</span>
              </div>
            ) : (
              'Confirmar Retiro'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Retirar;