'use strict';

const { AppError } = require('../utils/errors');

function notFound(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada', detalles: [] });
}

// Manejador centralizado: nunca expone trazas ni detalles internos.
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  let status = err.status || 500;
  let mensaje = err.message;
  let detalles = err.detalles || [];

  // Errores de PostgreSQL traducidos a estados HTTP.
  if (err.code === '23505') {
    status = 409;
    mensaje = 'El registro ya existe';
  } else if (err.code === '23503') {
    status = 400;
    mensaje = 'Referencia inexistente o registro relacionado';
  } else if (err.code === '22P02') {
    status = 400;
    mensaje = 'Identificador o dato con formato invalido';
  }

  if (status >= 500 && status !== 502 && status !== 503) {
    // El detalle queda en el servidor, no viaja al cliente.
    console.error('[error]', err);
    mensaje = 'Error interno del servidor';
    detalles = [];
  } else if (status === 502 || status === 503) {
    // Errores de un proveedor externo: se conserva el mensaje claro.
    console.error('[dependencia]', err.message);
  }

  if (res.headersSent) {
    return;
  }

  res.status(status).json({ error: mensaje, detalles });
}

module.exports = { notFound, errorHandler, AppError };
