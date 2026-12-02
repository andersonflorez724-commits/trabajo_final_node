'use strict';

const { app } = require('./app');
const { env } = require('./config/env');

const servidor = app.listen(env.port, () => {
  console.log(`srv-reportes activo en el puerto ${env.port}`);
});

process.on('unhandledRejection', (motivo) => {
  console.error('[unhandledRejection]', motivo);
});

process.on('SIGTERM', () => {
  servidor.close(() => process.exit(0));
});

module.exports = { servidor };
