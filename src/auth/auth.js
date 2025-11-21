import { users } from '../data/users.js';


// Función para verificar credenciales
export const authenticateUser = (username, password) => {
  return users.find(user => 
    (user.username === username || user.email === username) && 
    user.password === password
  );
};

// Función para actualizar último login
export const updateLastLogin = (userId) => {
  const user = users.find(u => u.id === userId);
  if (user) {
    user.lastLogin = new Date().toISOString().split('T')[0];
  }
  return user;
};