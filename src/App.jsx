import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { TransactionProvider } from './context/TransactionContext';
import AppRouter from './routes/AppRouter';

function App() {
  return (
    <Router>
      <AuthProvider>
        <TransactionProvider>
          <div className="App">
            <AppRouter />
          </div>
        </TransactionProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;