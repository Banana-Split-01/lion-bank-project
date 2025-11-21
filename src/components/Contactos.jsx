import React, { useState } from 'react';
import { FaUser, FaEnvelope, FaIdCard, FaMoneyBillWave, FaSearch, FaStar, FaPhone } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { users } from '../data/users';
import { useAuth } from '../context/AuthContext';

const Contactos = () => {
  const { currentUser } = useAuth(); 
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('todos');

  // Filtrar usuarios excluyendo al usuario actual
  const otrosUsuarios = users.filter(user => user.id !== currentUser?.id);

  // Filtrar y buscar contactos
  const contactosFiltrados = otrosUsuarios.filter(contacto => {
    const coincideBusqueda = 
      contacto.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contacto.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contacto.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contacto.accountNumber.toLowerCase().includes(searchTerm.toLowerCase());

    const coincideFiltro = 
      filterType === 'todos' ||
      (filterType === 'premium' && contacto.accountType === 'Premium') ||
      (filterType === 'gold' && contacto.accountType === 'Gold') ||
      (filterType === 'standard' && contacto.accountType === 'Standard');

    return coincideBusqueda && coincideFiltro;
  });

  // Función para transferir a un contacto
  const handleTransferir = (contacto) => {
    navigate('/dashboard/transferir', { 
      state: { 
        contactoSeleccionado: {
          cuentaDestino: contacto.accountNumber,
          nombreDestinatario: `${contacto.firstName} ${contacto.lastName}`,
          bancoDestino: 'lionbank'
        }
      }
    });
  };

  // Función para ver detalles del contacto
  const handleVerDetalles = (contacto) => {
    // En una aplicación real, esto abriría un modal o iría a una página de detalles
    alert(`Detalles de ${contacto.firstName} ${contacto.lastName}\n\n` +
          `Email: ${contacto.email}\n` +
          `Tipo de Cuenta: ${contacto.accountType}\n` +
          `Número de Cuenta: ${contacto.accountNumber}\n` +
          `Último acceso: ${contacto.lastLogin}`);
  };

  // Obtener color según el tipo de cuenta
  const getAccountTypeColor = (accountType) => {
    switch (accountType) {
      case 'Premium':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'Gold':
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'Standard':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      default:
        return 'bg-slate-500/20 text-blue-200 border-blue-500/30';
    }
  };

  // Obtener icono según el tipo de cuenta
  const getAccountTypeIcon = (accountType) => {
    switch (accountType) {
      case 'Premium':
        return <FaStar className="text-purple-400" />;
      case 'Gold':
        return <FaStar className="text-yellow-400" />;
      case 'Standard':
        return <FaUser className="text-blue-400" />;
      default:
        return <FaUser className="text-blue-300" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-slate-800/90 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-blue-600/50">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Contactos</h1>
            <p className="text-blue-200">Usuarios de Lion Bank - Transferencias rápidas</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-blue-200">Total de contactos</p>
            <p className="text-2xl font-bold text-green-400">{contactosFiltrados.length}</p>
          </div>
        </div>

        {/* Filtros y búsqueda */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-6">
          {/* Barra de búsqueda */}
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-blue-200 mb-2">Buscar contacto</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="text-blue-300" />
              </div>
              <input
                type="text"
                placeholder="Buscar por nombre, email o número de cuenta..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 bg-slate-700/50 border border-blue-500/30 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white placeholder-blue-300/50"
              />
            </div>
          </div>

          {/* Filtro por tipo de cuenta (opcional) */}
          <div>
            <label className="block text-sm font-medium text-blue-200 mb-2">Tipo de cuenta</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full bg-slate-700/50 border border-blue-500/30 rounded-xl px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white"
            >
              <option value="todos" className="bg-slate-700">Todos los tipos</option>
              <option value="premium" className="bg-slate-700">Premium</option>
              <option value="gold" className="bg-slate-700">Gold</option>
              <option value="standard" className="bg-slate-700">Standard</option>
            </select>
          </div>
        </div>

        {/* Lista de contactos */}
        {contactosFiltrados.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {contactosFiltrados.map((contacto) => (
              <div key={contacto.id} className="bg-slate-700/50 border border-blue-500/30 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 hover:border-blue-400/50">
                {/* Header de la tarjeta */}
                <div className="p-4 border-b border-blue-500/30">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-full flex items-center justify-center shadow-lg">
                        <span className="text-white font-bold text-sm">
                          {contacto.firstName.charAt(0)}{contacto.lastName.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-bold text-white">
                          {contacto.firstName} {contacto.lastName}
                        </h3>
                        <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs mt-1 border ${getAccountTypeColor(contacto.accountType)}`}>
                          {getAccountTypeIcon(contacto.accountType)}
                          <span>{contacto.accountType}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Información del contacto */}
                <div className="p-4 space-y-3">
                  <div className="flex items-center space-x-3 text-sm">
                    <FaEnvelope className="text-blue-300 flex-shrink-0" />
                    <span className="text-blue-200 truncate">{contacto.email}</span>
                  </div>
                  
                  <div className="flex items-center space-x-3 text-sm">
                    <FaIdCard className="text-blue-300 flex-shrink-0" />
                    <span className="text-blue-200 font-mono">{contacto.accountNumber}</span>
                  </div>

                  {contacto.phone && (
                    <div className="flex items-center space-x-3 text-sm">
                      <FaPhone className="text-blue-300 flex-shrink-0" />
                      <span className="text-blue-200">{contacto.phone}</span>
                    </div>
                  )}

                  <div className="flex items-center space-x-3 text-sm">
                    <FaMoneyBillWave className="text-blue-300 flex-shrink-0" />
                    <span className="text-blue-200">
                      Saldo: ${contacto.balance?.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                {/* Acciones */}
                <div className="p-4 border-t border-blue-500/30 bg-slate-600/30 rounded-b-xl">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleTransferir(contacto)}
                      className="flex-1 bg-gradient-to-r from-green-600 to-emerald-700 text-white py-2 px-3 rounded-lg text-sm font-medium hover:from-green-500 hover:to-emerald-600 transition-all duration-200 flex items-center justify-center space-x-1 border border-green-500/30"
                    >
                      <FaMoneyBillWave className="text-sm" />
                      <span>Transferir</span>
                    </button>
                    <button
                      onClick={() => handleVerDetalles(contacto)}
                      className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-2 px-3 rounded-lg text-sm font-medium hover:from-blue-500 hover:to-indigo-600 transition-all duration-200 flex items-center justify-center space-x-1 border border-blue-500/30"
                    >
                      <FaUser className="text-sm" />
                      <span>Detalles</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-slate-700/50 rounded-xl border border-blue-500/30">
            <FaUser className="mx-auto text-blue-300 text-4xl mb-4" />
            <p className="text-blue-200 text-lg">No se encontraron contactos</p>
            <p className="text-blue-300">Intenta con otros términos de búsqueda o filtros</p>
          </div>
        )}

        {/* Información adicional */}
        <div className="mt-6 p-4 bg-blue-500/20 border border-blue-500/30 rounded-xl">
          <h4 className="font-medium text-blue-200 mb-2">Información sobre contactos</h4>
          <ul className="text-blue-200 text-sm space-y-1">
            <li>• Las transferencias a contactos Lion Bank son instantáneas y sin comisión</li>
            <li>• Solo se muestran usuarios activos del sistema Lion Bank</li>
            <li>• Puedes buscar contactos por nombre, email o número de cuenta</li>
            <li>• El botón "Transferir" te llevará directamente al formulario de transferencia</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Contactos;