'use strict';

require('dotenv').config();

function requerido(nombre, valor) {
  if (valor === undefined || valor === null || String(valor).trim() === '') {
    throw new Error(`Variable de entorno obligatoria no definida: ${nombre}`);
  }
  return valor;
}

const env = {
  port: Number(process.env.PORT || 3002),
  jwtSecret: requerido('JWT_SECRET', process.env.JWT_SECRET),
  gestionUrl: requerido('GESTION_URL', process.env.GESTION_URL).replace(/\/$/, ''),
  gestionTimeoutMs: Number(process.env.GESTION_TIMEOUT_MS || 20000),
  corsOrigin: process.env.CORS_ORIGIN || '*'
};

module.exports = { env };
