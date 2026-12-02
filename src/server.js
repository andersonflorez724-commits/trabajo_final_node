'use strict';

const { app } = require('./app');
const { env } = require('./config/env');

const servidor = app.listen(env.port, () => {
  console.log(`srv-autenticacion activo en el puerto ${env.port}`);
});

// Un error no controlado no debe tumbar el proceso.
process.on('unhandledRejection', (motivo) => {
  console.error('[unhandledRejection]', motivo);
});

process.on('SIGTERM', () => {
  servidor.close(() => process.exit(0));
});

module.exports = { servidor };
