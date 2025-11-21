import { users} from '../data/users.js';


//Encuentra al usuario por su numero de cuenta
export const findUserByAccountNumber = (accountNumber) => {
  return users.find(user => user.accountNumber === accountNumber);
};

export const agregarMovimiento = (userId, nuevoMovimiento) => {
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex === -1) {
    return null;
  }

  const user = users[userIndex];

  const userCopy = {...user};
  
  if (!Array.isArray(userCopy.movimientos)) {
    userCopy.movimientos = [];
  }

  let montoAjustado = nuevoMovimiento.monto;
  
  if (nuevoMovimiento.tipo === 'deposito') {
    userCopy.balance += Math.abs(montoAjustado);
  } else if (nuevoMovimiento.tipo === 'retiro' || nuevoMovimiento.tipo === 'transferencia') {
    userCopy.balance -= Math.abs(montoAjustado);
  }

  const movimiento = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    fecha: new Date().toLocaleDateString('es-ES'),
    hora: new Date().toLocaleTimeString('es-ES'),
    timestamp: Date.now(),
    saldo: userCopy.balance,
    ...nuevoMovimiento
  };

  userCopy.movimientos = [movimiento, ...userCopy.movimientos];
  
  users[userIndex] = userCopy;
  
  return userCopy;
};
