'use strict';

const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const { UnauthorizedError } = require('./errors');

function verificarToken(token) {
  try {
    return jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch (error) {
    throw new UnauthorizedError('Token invalido o expirado');
  }
}

module.exports = { verificarToken };
