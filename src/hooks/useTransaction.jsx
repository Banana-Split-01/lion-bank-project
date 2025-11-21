import { useState } from 'react';
import { agregarMovimiento } from '../services/userServices';
import { useAuth } from '../context/AuthContext';

export const useTransactions = () => {
  const { currentUser, setCurrentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleTransaction = async (nuevoMovimiento) => {
    if (!currentUser) {
      setError('Usuario no autenticado');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      const usuarioActualizado = agregarMovimiento(currentUser.id, nuevoMovimiento);
      
      if (!usuarioActualizado) {
        setError('Error al procesar la transacción');
        return false;
      }
      
      setCurrentUser(usuarioActualizado);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    handleTransaction,
    loading,
    error,
    clearError: () => setError(null)
  };
};