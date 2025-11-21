import React, { useState } from 'react';
import { FaEye, FaEyeSlash, FaUser, FaLock, FaShieldAlt, FaExclamationTriangle } from 'react-icons/fa';
import { authenticateUser, updateLastLogin } from '../auth/auth';
import { GiLion } from 'react-icons/gi';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {

  //Tratando de iniciar el login con el contexto
  const { onLoginSuccess } = useAuth();
  const navigate = useNavigate(); // Hook para redirección

  //Estado del formulario inicial
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    rememberMe: false
  });
  //Estado de mostrar el password en el input de contrasenia
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  /*
  Cuando se manda a llamar esta funcion, es porque va a cambiar el estado del formulario de login
  toma un parametro event(e), desestrucura los valores que apuntaron al e.target una vez desestrcuturados
  los guarda en el estado con SetFormData y al final limpia los errores
  */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Limpiar error cuando el usuario empiece a escribir
    if (error) setError('');
  };

  //Envia el formulario de Login
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validación básica antes de enviar
    if (!formData.username.trim() || !formData.password.trim()) {
      setError('Por favor, completa todos los campos');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Eliminé el setTimeout y lo reemplacé con una promesa más limpia
      const authenticatedUser = authenticateUser(formData.username, formData.password);
      
      if (authenticatedUser) {
        // Actualizar último login, registra la fecha del último login (para mostrar en perfil, estadísticas, etc.).
        updateLastLogin(authenticatedUser.id);
        
        console.log('Login exitoso:', authenticatedUser);
        
        // IMPORTANTE: Siempre debería existir onLoginSuccess del contexto
        if (onLoginSuccess) {
          onLoginSuccess(authenticatedUser);
          // La redirección ahora se maneja automáticamente en AppRouter
          // gracias al estado currentUser en AuthContext
        }
        
        // Opcional: Mostrar feedback visual en lugar de alert
        // Podrías agregar un toast notification aquí
        
      } else {
        //Si las credenciales no coinciden, se guarda un mensaje de error en el estado, que luego puedes mostrar en la interfaz.
        setError('Usuario o contraseña incorrectos. Por favor, verifica tus credenciales.');
      }
    } catch (err) {
      //Evita que la app se rompa y permite mostrar un mensaje amigable al usuario.
      console.error('Error en login:', err);
      setError('Error en el sistema. Por favor, intenta más tarde.');
    } finally {
      //Sirve para detener el spinner de carga y permitir nuevas interacciones independientemente si hubo error o no
      setIsLoading(false);
    }
  };

  //Maneja la visibilidad del password
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Manejar tecla Enter en cualquier campo del formulario
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-navy-950 to-indigo-900 flex items-center justify-center p-4">
      {/* Efectos de fondo sutiles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-800/30 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-800/30 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
      </div>

      <div className="max-w-md w-full relative z-10">
        {/* Header mejorado */}
        <div className="text-center mb-10">
          <div className="flex justify-center items-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-navy-900 rounded-full blur-lg opacity-75"></div>
              <div className="relative bg-gradient-to-br from-blue-800 to-navy-950 rounded-full p-4 shadow-2xl border border-blue-600">
                <GiLion className="text-white text-3xl" />
              </div>
            </div>
            <div className="ml-4">
              <h1 className="text-4xl font-bold text-white tracking-tight">LION BANK</h1>
              <div className="w-16 h-1 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-full mt-2 mx-auto"></div>
            </div>
          </div>
          <p className="text-blue-200 text-lg font-light">Banca Digital Segura</p>
        </div>

        {/* Tarjeta de login */}
        <div className="bg-slate-800/90 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden border border-blue-700/50">
          <div className="p-10">
            {/* Encabezado del formulario */}
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-white">Acceso Seguro</h2>
              <p className="text-blue-200 mt-2">Ingrese sus credenciales para continuar</p>
            </div>

            {/* Mensaje de error */}
            {error && (
              <div className="mb-6 p-4 bg-red-900/50 border border-red-600 rounded-xl flex items-start space-x-3 animate-fade-in">
                <div className="flex-shrink-0">
                  <FaExclamationTriangle className="text-red-400 mt-0.5" />
                </div>
                <div>
                  <p className="text-red-200 text-sm font-medium">{error}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Campo de usuario */}
              <div className="mb-6">
                <label htmlFor="username" className="block text-sm font-semibold text-blue-200 mb-3">
                  Usuario
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FaUser className="text-blue-400 group-focus-within:text-blue-300 transition-colors duration-200" />
                  </div>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    onKeyPress={handleKeyPress}
                    className="w-full pl-12 pr-4 py-4 bg-slate-900/70 border border-blue-600/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 placeholder-blue-300/50 text-white"
                    placeholder="Ingrese su usuario"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Campo de contraseña */}
              <div className="mb-6">
                <label htmlFor="password" className="block text-sm font-semibold text-blue-200 mb-3">
                  Contraseña
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FaLock className="text-blue-400 group-focus-within:text-blue-300 transition-colors duration-200" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    onKeyPress={handleKeyPress}
                    className="w-full pl-12 pr-12 py-4 bg-slate-900/70 border border-blue-600/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 placeholder-blue-300/50 text-white"
                    placeholder="Ingrese su contraseña"
                    required
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-4 flex items-center transition-colors duration-200"
                    onClick={togglePasswordVisibility}
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <FaEyeSlash className="text-blue-400 hover:text-blue-300" />
                    ) : (
                      <FaEye className="text-blue-400 hover:text-blue-300" />
                    )}
                  </button>
                </div>
              </div>

              {/* Opciones adicionales */}
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center">
                  <div className="relative">
                    <input
                      type="checkbox"
                      id="rememberMe"
                      name="rememberMe"
                      checked={formData.rememberMe}
                      onChange={handleChange}
                      className="sr-only"
                      disabled={isLoading}
                    />
                    <div className={`w-5 h-5 border-2 rounded border-blue-500 flex items-center justify-center transition-all duration-200 ${
                      formData.rememberMe ? 'bg-blue-500 border-blue-500' : 'bg-slate-900/70'
                    } ${isLoading ? 'opacity-50' : ''}`}>
                      {formData.rememberMe && (
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <label htmlFor="rememberMe" className={`ml-3 text-sm text-blue-200 cursor-pointer select-none ${isLoading ? 'opacity-50' : ''}`}>
                    Recordar usuario
                  </label>
                </div>
                <a href="#" className={`text-sm text-blue-300 hover:text-blue-100 font-medium transition-colors duration-200 ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}>
                  ¿Contraseña olvidada?
                </a>
              </div>

              {/* Botón de envío */}
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-4 px-6 rounded-xl font-semibold text-white focus:outline-none focus:ring-4 transition-all duration-200 transform ${
                  isLoading 
                    ? 'bg-blue-600 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] border border-blue-500'
                }`}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center space-x-3">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Verificando credenciales...</span>
                  </div>
                ) : (
                  <span className="flex items-center justify-center space-x-2">
                    <FaLock className="text-sm" />
                    <span>Acceder al sistema</span>
                  </span>
                )}
              </button>
            </form>

            {/* Enlace de registro */}
            <div className="mt-8 text-center">
              <p className="text-blue-300 text-sm">
                ¿Es nuevo en Lion Bank?{' '}
                <a href="#" className={`text-blue-100 hover:text-white font-semibold transition-colors duration-200 ${isLoading ? 'pointer-events-none opacity-50' : ''}`}>
                  Solicite una cuenta
                </a>
              </p>
            </div>
          </div>

          {/* Pie de página con seguridad */}
          <div className="bg-gradient-to-r from-blue-900/50 to-indigo-900/50 px-10 py-5 border-t border-blue-700/50">
            <div className="flex items-center justify-center space-x-3 text-sm text-blue-200">
              <div className="flex items-center space-x-2">
                <FaShieldAlt className="text-blue-300" />
                <span className="font-medium">Sistema seguro</span>
              </div>
              <div className="h-4 w-px bg-blue-600"></div>
              <span>Encriptación SSL 256-bit</span>
            </div>
          </div>
        </div>

        {/* Información adicional */}
        <div className="mt-8 text-center">
          <p className="text-blue-300 text-sm">
            © 2024 Lion Bank. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;