'use strict';

const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const { UnauthorizedError } = require('./errors');

function firmarToken(cuenta) {
  return jwt.sign(
    {
      sub: String(cuenta.id),
      correo: cuenta.correo,
      nombre: cuenta.nombre
    },
    env.jwtSecret,
    {
      algorithm: 'HS256',
      expiresIn: env.jwtExpiresIn
    }
  );
}

function verificarToken(token) {
  try {
    return jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch (error) {
    throw new UnauthorizedError('Token invalido o expirado');
  }
}

module.exports = { firmarToken, verificarToken };
