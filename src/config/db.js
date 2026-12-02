'use strict';

const postgres = require('postgres');
const { env } = require('./env');

// Patron Singleton: una sola instancia del pool de conexiones compartida
// por todo el proceso.
const esLocal = /localhost|127\.0\.0\.1/.test(env.databaseUrl);

const sql = postgres(env.databaseUrl, {
  max: 5,
  idle_timeout: 20,
  connect_timeout: 15,
  ssl: esLocal ? false : 'require',
  // Necesario con el pooler en modo transaction (Vercel, puerto 6543).
  prepare: false
});

module.exports = { sql };
