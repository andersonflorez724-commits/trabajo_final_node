'use strict';

require('dotenv').config();

function requerido(nombre, valor) {
  if (valor === undefined || valor === null || String(valor).trim() === '') {
    throw new Error(`Variable de entorno obligatoria no definida: ${nombre}`);
  }
  return valor;
}

const env = {
  port: Number(process.env.PORT || 3000),
  databaseUrl: requerido('DATABASE_URL', process.env.DATABASE_URL),
  jwtSecret: requerido('JWT_SECRET', process.env.JWT_SECRET),
  corsOrigin: process.env.CORS_ORIGIN || '*'
};

module.exports = { env };
