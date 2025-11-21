import React, { useState } from 'react';
import { FaArrowUp, FaCreditCard, FaExchangeAlt, FaInfoCircle } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';
import { useTransaction } from '../context/TransactionContext'; //  Importar useTransaction

const Depositar = () => { //  Eliminar el prop onTransaction

  const { currentUser } = useAuth();
  const { onTransaction, transactionLoading, transactionError } = useTransaction(); //  Usar el contexto

  //State para manejar el formulario
  const [formData, setFormData] = useState({
    monto: '',
    metodo: 'transferencia',
    descripcion: ''
  });
  
  //State para manejar errores
  const [error, setError] = useState('');
  //  Ya no necesitas isLoading state porque tienes transactionLoading del contexto

  //Maneja el envio del formulario
  const handleSubmit = async (e) => { //  Hacer async
    e.preventDefault();
    setError('');

    const monto = parseFloat(formData.monto);
    if (monto <= 0) {
      setError('El monto debe ser mayor a 0');
      return;
    }

    const deposito = {
      tipo: 'deposito',
      monto: monto,
      descripcion: formData.descripcion || `Depósito via ${formData.metodo}`,
      metodo: formData.metodo
    };

    try {
      const resultado = await onTransaction(deposito); // ✅ Usar onTransaction del contexto

      if (resultado === false) {
        setError('No se pudo completar el depósito. Intenta nuevamente.');
        return;
      }

      setFormData({
        monto: '',
        metodo: 'transferencia',
        descripcion: ''
      });

      Swal.fire({
        title: "¡Depósito Exitoso!",
        text: `Se han depositado $${monto.toLocaleString('es-ES', { minimumFractionDigits: 2 })} a tu cuenta`,
        icon: "success",
        iconColor: "#10B981",
        draggable: true,
        background: "#1e293b",
        color: "#f1f5f9",
        confirmButtonColor: "#10B981",
        confirmButtonText: "Continuar"
      });
      
      //  No necesitas navegar a la misma página, el estado ya se actualizó
      // navigate('/dashboard/depositar'); // Esto es innecesario

    } catch (err) {
      setError('Error inesperado: ' + err.message);
    }
  };

  //Maneja cambios en el formulario para actualizar el state
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    if (error) setError('');
  };

  const montosRapidos = [100, 500, 1000, 2000, 5000];

  //Calcula el nuevo saldo despues del deposito
  const calcularNuevoSaldo = () => {
    if (!formData.monto) return currentUser?.balance || 0;
    const monto = parseFloat(formData.monto);
    return (currentUser?.balance || 0) + monto;
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-slate-800/90 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-blue-600/50">
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-green-500/20 p-3 rounded-xl border border-green-500/30">
            <FaArrowUp className="text-green-400 text-2xl" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Realizar Depósito</h1>
            <p className="text-blue-200">Agrega fondos a tu cuenta Lion Bank</p>
          </div>
        </div>

        <div className="bg-blue-500/20 border border-blue-500/30 rounded-xl p-4 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-blue-200 font-medium">Saldo actual</p>
              <p className="text-2xl font-bold text-white">
                ${currentUser?.balance?.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-blue-200 text-sm">Límite por depósito: $50,000</p>
              <p className="text-blue-200 text-sm">Depósitos hoy: $0</p>
            </div>
          </div>
        </div>

        {/* ✅ Mostrar error del contexto o local */}
        {(error || transactionError) && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 text-red-200 rounded-xl">
            {error || transactionError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-blue-200 mb-2">
              Monto a Depositar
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
                max="50000"
                className="block w-full pl-10 pr-3 py-3 bg-slate-700/50 border border-blue-500/30 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 text-white placeholder-blue-300/50"
                placeholder="0.00"
                required
                disabled={transactionLoading} // ✅ Deshabilitar durante carga
              />
            </div>
          </div>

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
                  disabled={transactionLoading} // ✅ Deshabilitar durante carga
                  className="px-3 py-2 bg-slate-700/50 border border-blue-500/30 rounded-xl hover:border-green-500 hover:bg-green-500/20 transition duration-200 text-blue-200 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ${monto}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-200 mb-2">
              Método de Depósito
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="relative flex cursor-pointer">
                <input
                  type="radio"
                  name="metodo"
                  value="transferencia"
                  checked={formData.metodo === 'transferencia'}
                  onChange={handleChange}
                  className="sr-only"
                  disabled={transactionLoading} // ✅ Deshabilitar durante carga
                />
                <div className={`flex items-center space-x-3 p-4 border-2 rounded-xl w-full transition-all duration-200 ${
                  formData.metodo === 'transferencia'
                    ? 'border-green-500 bg-green-500/20'
                    : 'border-blue-500/30 bg-slate-700/50 hover:border-green-500/50'
                  } ${transactionLoading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  <FaExchangeAlt className={`text-xl ${
                    formData.metodo === 'transferencia' ? 'text-green-400' : 'text-blue-300'
                  }`} />
                  <div>
                    <p className={`font-medium ${
                      formData.metodo === 'transferencia' ? 'text-white' : 'text-blue-200'
                    }`}>Transferencia</p>
                    <p className={`text-sm ${
                      formData.metodo === 'transferencia' ? 'text-green-300' : 'text-blue-300'
                    }`}>Bancaria</p>
                  </div>
                </div>
              </label>

              <label className="relative flex cursor-pointer">
                <input
                  type="radio"
                  name="metodo"
                  value="tarjeta"
                  checked={formData.metodo === 'tarjeta'}
                  onChange={handleChange}
                  className="sr-only"
                  disabled={transactionLoading} // ✅ Deshabilitar durante carga
                />
                <div className={`flex items-center space-x-3 p-4 border-2 rounded-xl w-full transition-all duration-200 ${
                  formData.metodo === 'tarjeta'
                    ? 'border-green-500 bg-green-500/20'
                    : 'border-blue-500/30 bg-slate-700/50 hover:border-green-500/50'
                  } ${transactionLoading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  <FaCreditCard className={`text-xl ${
                    formData.metodo === 'tarjeta' ? 'text-green-400' : 'text-blue-300'
                  }`} />
                  <div>
                    <p className={`font-medium ${
                      formData.metodo === 'tarjeta' ? 'text-white' : 'text-blue-200'
                    }`}>Tarjeta</p>
                    <p className={`text-sm ${
                      formData.metodo === 'tarjeta' ? 'text-green-300' : 'text-blue-300'
                    }`}>Débito/Crédito</p>
                  </div>
                </div>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-200 mb-2">
              Descripción (Opcional)
            </label>
            <input
              type="text"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              className="block w-full px-3 py-3 bg-slate-700/50 border border-blue-500/30 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 text-white placeholder-blue-300/50 disabled:opacity-50"
              placeholder="Ej: Depósito de nómina, Transferencia externa, etc."
              disabled={transactionLoading} // ✅ Deshabilitar durante carga
            />
          </div>

          <div className="bg-slate-700/50 rounded-xl p-4 border border-green-500/30">
            <h3 className="font-medium text-white mb-3 flex items-center">
              Resumen del Depósito
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-blue-200">Monto a depositar:</span>
                <span className="font-medium text-white">
                  ${formData.monto ? parseFloat(formData.monto).toLocaleString('es-ES', { minimumFractionDigits: 2 }) : '0.00'}
                </span>
              </div>

              <div className="flex justify-between border-t border-green-500/30 pt-2">
                <span className="text-white font-medium">Total a acreditar:</span>
                <span className="font-bold text-green-400">
                  ${formData.monto ? parseFloat(formData.monto).toLocaleString('es-ES', { minimumFractionDigits: 2 }) : '0.00'}
                </span>
              </div>

              <div className="flex justify-between border-t border-green-500/30 pt-2">
                <span className="text-white font-medium">Nuevo saldo:</span>
                <span className="font-bold text-green-400">
                  ${calcularNuevoSaldo().toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-blue-500/20 border border-blue-500/30 rounded-xl p-4">
            <h4 className="font-medium text-blue-200 mb-2 flex items-center">
              <FaInfoCircle className="mr-2 text-blue-300" />
              Información importante
            </h4>
            <ul className="text-blue-200 text-sm space-y-1">
              <li>• Los depósitos por transferencia se reflejan inmediatamente</li>
              <li>• Los depósitos con tarjeta pueden tomar hasta 24 horas</li>
              <li>• Límite máximo por depósito: $50,000 USD</li>
              <li>• No hay comisiones por depósitos en Lion Bank</li>
              <li>• Los fondos están disponibles inmediatamente después del depósito</li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={!formData.monto || parseFloat(formData.monto) <= 0 || transactionLoading}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-700 text-white py-3 px-4 rounded-xl font-medium hover:from-green-500 hover:to-emerald-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-slate-800 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] border border-green-500/30"
          >
            {transactionLoading ? ( // ✅ Usar transactionLoading del contexto
              <div className="flex items-center justify-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Procesando...</span>
              </div>
            ) : (
              'Realizar Depósito'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Depositar;