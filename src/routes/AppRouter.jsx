import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Login from '../components/Login';
import DashboardLayout from '../components/DashboardLayout';
import DashboardHome from '../components/DashboardHome';
import Depositar from '../components/Depositar';
import Retirar from '../components/Retirar';
import Transferir from '../components/Transferir';
import HistorialMovimientos from '../components/HistorialMovimientos';
import Contactos from '../components/Contactos';

const ProtectedRoute = ({ children }) => {
  const { currentUser } = useAuth();
  return currentUser ? children : <Navigate to="/" />;
};

const AppRouter = () => {
  const { currentUser } = useAuth();

  return (
    <Routes>
      {/* Ruta pública - Login */}
      <Route 
        path="/" 
        element={
          currentUser ? 
            <Navigate to="/dashboard" /> : 
            <Login />
        } 
      />
      
      {/* Rutas protegidas del Dashboard */}
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardHome />} />
        <Route path="depositar" element={<Depositar />} />
        <Route path="retirar" element={<Retirar />} />
        <Route path="transferir" element={<Transferir />} />
        <Route path="historial" element={<HistorialMovimientos />} />
        <Route path="contactos" element={<Contactos />} />
      </Route>

      {/* Ruta por defecto */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default AppRouter;