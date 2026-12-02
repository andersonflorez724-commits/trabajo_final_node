'use strict';

const { UnauthorizedError } = require('../utils/errors');
const { verificarToken } = require('../utils/jwt');

// Todas las rutas protegidas verifican el token por si mismas.
function autenticar(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Falta el token de autenticacion'));
  }

  const token = header.slice(7).trim();
  if (!token) {
    return next(new UnauthorizedError('Token vacio'));
  }

  try {
    const payload = verificarToken(token);
    req.usuario = {
      id: Number(payload.sub),
      correo: payload.correo,
      nombre: payload.nombre
    };
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = { autenticar };
