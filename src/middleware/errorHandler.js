'use strict';

function notFound(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada', detalles: [] });
}

function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  let status = err.status || 500;
  let mensaje = err.message;
  let detalles = err.detalles || [];

  if (status >= 500 && status !== 502 && status !== 503) {
    console.error('[error]', err);
    mensaje = 'Error interno del servidor';
    detalles = [];
  } else if (status === 502 || status === 503) {
    console.error('[dependencia]', err.message);
  }

  if (res.headersSent) return;
  res.status(status).json({ error: mensaje, detalles });
}

module.exports = { notFound, errorHandler };
