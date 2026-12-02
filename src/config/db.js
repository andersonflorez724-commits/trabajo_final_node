'use strict';

const postgres = require('postgres');
const { env } = require('./env');

// Patron Singleton: un unico pool de conexiones para todo el proceso.
const esLocal = /localhost|127\.0\.0\.1/.test(env.databaseUrl);

const sql = postgres(env.databaseUrl, {
  max: 5,
  idle_timeout: 20,
  connect_timeout: 15,
  ssl: esLocal ? false : 'require',
  prepare: false
});

module.exports = { sql };
