import React, { useState } from 'react';
import { FaExchangeAlt, FaExclamationTriangle, FaChevronDown, FaUser } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { users } from '../data/users';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';
import { useTransaction } from '../context/TransactionContext'; //  Importar useTransaction

const Transferir = () => { //  Eliminar el prop onTransaction
  const { currentUser } = useAuth();
  const { onTransaction, transactionLoading, transactionError } = useTransaction(); //  Usar el contexto
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    monto: '',
    cuentaDestino: '',
    descripcion: ''
  });
  const [error, setError] = useState('');
  const [mostrarSelector, setMostrarSelector] = useState(false);
  //  Ya no necesitas isLoading state porque tienes transactionLoading del contexto

  // Filtrar usuarios excluyendo al usuario actual
  const usuariosDisponibles = users.filter(u => u.id !== currentUser.id);

  // Obtener usuario seleccionado
  const usuarioDestino = usuariosDisponibles.find(u => u.accountNumber === formData.cuentaDestino);

  const handleSubmit = async (e) => { // Hacer async
    e.preventDefault();
    setError('');

    const monto = parseFloat(formData.monto);
    
    // Validaciones
    if (monto <= 0) {
      setError('El monto debe ser mayor a 0');
      return;
    }

    if (monto > currentUser.balance) {
      setError('Fondos insuficientes. Tu saldo actual es insuficiente para realizar esta transferencia.');
      return;
    }

    if (monto > 50000) {
      setError('El monto máximo por transferencia es de $50,000 USD');
      return;
    }

    // Validar cuenta destino
    if (!formData.cuentaDestino) {
      setError('Debes seleccionar una cuenta destino');
      return;
    }

    const transferencia = {
      tipo: 'transferencia',
      monto: monto, //  NO necesita ser negativo, el servicio se encarga
      descripcion: formData.descripcion || `Transferencia a ${usuarioDestino.firstName} ${usuarioDestino.lastName}`,
      cuentaDestino: formData.cuentaDestino,
      usuarioDestino: usuarioDestino.firstName + ' ' + usuarioDestino.lastName
    };

    try {
      const resultado = await onTransaction(transferencia); //  Usar onTransaction del contexto
      
      if (resultado === false) {
        setError('No se pudo completar la transferencia. Intenta nuevamente.');
        return;
      }

      // Reset form
      setFormData({
        monto: '',
        cuentaDestino: '',
        descripcion: ''
      });

      Swal.fire({
        title: "¡Transferencia Exitosa!",
        text: `Se han transferido $${monto.toLocaleString('es-ES', { minimumFractionDigits: 2 })} a ${usuarioDestino.firstName} ${usuarioDestino.lastName}`,
        icon: "success",
        iconColor: "#10B981",
        draggable: true,
        background: "#1e293b",
        color: "#f1f5f9",
        confirmButtonColor: "#10B981",
        confirmButtonText: "Continuar"
      });
      
      //  No necesitas navegar a la misma página
      // navigate('/dashboard/transferir'); //  Esto es innecesario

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

  const seleccionarCuenta = (usuario) => {
    setFormData({
      ...formData,
      cuentaDestino: usuario.accountNumber
    });
    setMostrarSelector(false);
  };

  const montosRapidos = [100, 500, 1000, 2000, 5000];

  const calcularNuevoSaldo = () => {
    if (!formData.monto) return currentUser?.balance || 0;
    const monto = parseFloat(formData.monto);
    return (currentUser?.balance || 0) - monto;
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-slate-800/90 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-blue-600/50">
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-purple-500/20 p-3 rounded-xl border border-purple-500/30">
            <FaExchangeAlt className="text-purple-400 text-2xl" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Transferir Fondos</h1>
            <p className="text-blue-200">Transfiere dinero a otras cuentas Lion Bank</p>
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
              <p className="text-blue-200 text-sm">Límite por transferencia: $50,000</p>
              <p className="text-blue-200 text-sm">Cuenta: {currentUser?.accountNumber}</p>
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
          {/* Selector de cuenta destino */}
          <div>
            <label className="block text-sm font-medium text-blue-200 mb-2">
              Seleccionar Cuenta Destino
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setMostrarSelector(!mostrarSelector)}
                disabled={transactionLoading} //  Deshabilitar durante carga
                className={`w-full flex justify-between items-center px-4 py-3 border rounded-xl text-left transition-all duration-200 ${
                  usuarioDestino 
                    ? 'border-purple-500 bg-purple-500/20' 
                    : 'border-blue-500/30 bg-slate-700/50 hover:border-purple-500/50'
                } ${transactionLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {usuarioDestino ? (
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center border border-purple-500/30">
                      <FaUser className="text-purple-400 text-sm" />
                    </div>
                    <div>
                      <p className="font-medium text-white">
                        {usuarioDestino.firstName} {usuarioDestino.lastName}
                      </p>
                      <p className="text-sm text-blue-200">
                        {usuarioDestino.accountNumber} • {usuarioDestino.accountType}
                      </p>
                    </div>
                  </div>
                ) : (
                  <span className="text-blue-300">Selecciona una cuenta destino...</span>
                )}
                <FaChevronDown className={`text-blue-300 transition-transform duration-200 ${mostrarSelector ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown de cuentas */}
              {mostrarSelector && (
                <div className="absolute z-10 w-full mt-1 bg-slate-700 border border-blue-500/30 rounded-xl shadow-2xl max-h-60 overflow-y-auto">
                  <div className="p-2">
                    {usuariosDisponibles.map((usuario) => (
                      <button
                        key={usuario.id}
                        type="button"
                        onClick={() => seleccionarCuenta(usuario)}
                        disabled={transactionLoading} // Deshabilitar durante carga
                        className="w-full flex items-center space-x-3 p-3 hover:bg-slate-600/50 rounded-lg transition duration-200 border border-transparent hover:border-purple-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <div className="w-10 h-10 bg-purple-500/20 rounded-full flex items-center justify-center border border-purple-500/30">
                          <span className="font-medium text-purple-300 text-sm">
                            {usuario.firstName.charAt(0)}{usuario.lastName.charAt(0)}
                          </span>
                        </div>
                        <div className="flex-1 text-left">
                          <p className="font-medium text-white">
                            {usuario.firstName} {usuario.lastName}
                          </p>
                          <p className="text-sm text-blue-200">
                            {usuario.accountNumber} • {usuario.accountType}
                          </p>
                          <p className="text-xs text-blue-300">
                            Saldo: ${usuario.balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Información del destinatario seleccionado */}
            {usuarioDestino && (
              <div className="mt-3 p-3 bg-purple-500/20 border border-purple-500/30 rounded-xl">
                <p className="text-purple-300 text-sm">
                  <strong>Destinatario seleccionado:</strong> {usuarioDestino.firstName} {usuarioDestino.lastName}
                </p>
              </div>
            )}
          </div>

          {/* Monto */}
          <div>
            <label className="block text-sm font-medium text-blue-200 mb-2">
              Monto a Transferir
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
                className="block w-full pl-10 pr-3 py-3 bg-slate-700/50 border border-blue-500/30 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-blue-300/50 disabled:opacity-50"
                placeholder="0.00"
                required
                disabled={transactionLoading} // Deshabilitar durante carga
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
                  className="px-3 py-2 bg-slate-700/50 border border-blue-500/30 rounded-xl hover:border-purple-500 hover:bg-purple-500/20 transition duration-200 text-blue-200 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ${monto}
                </button>
              ))}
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
              className="block w-full px-3 py-3 bg-slate-700/50 border border-blue-500/30 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-blue-300/50 disabled:opacity-50"
              placeholder="Ej: Pago de servicios, Transferencia mensual, etc."
              disabled={transactionLoading} //  Deshabilitar durante carga
            />
          </div>

          {/* Resumen de la transferencia */}
          <div className="bg-slate-700/50 rounded-xl p-4 border border-purple-500/30">
            <h3 className="font-medium text-white mb-3">Resumen de la Transferencia</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-blue-200">Monto a transferir:</span>
                <span className="font-medium text-white">
                  ${formData.monto ? parseFloat(formData.monto).toLocaleString('es-ES', { minimumFractionDigits: 2 }) : '0.00'}
                </span>
              </div>
              
              {usuarioDestino && (
                <div className="flex justify-between">
                  <span className="text-blue-200">Destinatario:</span>
                  <span className="font-medium text-white text-right">
                    {usuarioDestino.firstName} {usuarioDestino.lastName}
                  </span>
                </div>
              )}
              
              <div className="flex justify-between border-t border-purple-500/30 pt-2">
                <span className="text-white font-medium">Total a debitar:</span>
                <span className="font-bold text-red-400">
                  -${formData.monto ? parseFloat(formData.monto).toLocaleString('es-ES', { minimumFractionDigits: 2 }) : '0.00'}
                </span>
              </div>
              
              <div className="flex justify-between border-t border-purple-500/30 pt-2">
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
              <li>• Las transferencias entre cuentas Lion Bank son instantáneas</li>
              <li>• No hay comisiones por transferencias internas</li>
              <li>• Límite por transferencia: $50,000 USD</li>
              <li>• Verifica cuidadosamente la cuenta destino antes de confirmar</li>
              <li>• No puedes transferir a tu propia cuenta</li>
            </ul>
          </div>

          {/* Botón de envío */}
          <button
            type="submit"
            disabled={!formData.monto || !formData.cuentaDestino || parseFloat(formData.monto) <= 0 || parseFloat(formData.monto) > currentUser?.balance || transactionLoading}
            className="w-full bg-gradient-to-r from-purple-600 to-violet-700 text-white py-3 px-4 rounded-xl font-medium hover:from-purple-500 hover:to-violet-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-800 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] border border-purple-500/30"
          >
            {transactionLoading ? ( // Usar transactionLoading del contexto
              <div className="flex items-center justify-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Procesando...</span>
              </div>
            ) : (
              'Confirmar Transferencia'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Transferir;