// src/context/TransactionContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useTransactions } from '../hooks/useTransaction';

const TransactionContext = createContext();

export const useTransaction = () => {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransaction debe usarse dentro de TransactionProvider');
  }
  return context;
};

export const TransactionProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const { handleTransaction, loading, error, clearError } = useTransactions();
  
  const [movimientos, setMovimientos] = useState([]);

  // Sincronizar movimientos cuando currentUser cambie
  useEffect(() => {
    if (currentUser) {
      setMovimientos(currentUser.movimientos || []);
    }
  }, [currentUser]);

  const value = {
    userData: currentUser,
    movimientos,
    onTransaction: handleTransaction,
    transactionLoading: loading,
    transactionError: error,
    clearTransactionError: clearError
  };

  return (
    <TransactionContext.Provider value={value}>
      {children}
    </TransactionContext.Provider>
  );
};