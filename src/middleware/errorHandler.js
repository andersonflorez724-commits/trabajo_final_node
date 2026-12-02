'use strict';

function notFound(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada', detalles: [] });
}

function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  let status = err.status || 500;
  let mensaje = err.message;
  let detalles = err.detalles || [];

  if (err.code === '23505') {
    status = 409;
    mensaje = 'El registro ya existe o viola una restriccion de unicidad';
  } else if (err.code === '23503') {
    const esBorrado = req.method === 'DELETE';
    status = esBorrado ? 409 : 400;
    mensaje = esBorrado
      ? 'No se puede eliminar: el registro tiene datos relacionados'
      : 'Referencia inexistente o registro relacionado';
  } else if (err.code === '22P02') {
    status = 400;
    mensaje = 'Identificador o dato con formato invalido';
  }

  if (status >= 500) {
    console.error('[error]', err);
    mensaje = 'Error interno del servidor';
    detalles = [];
  }

  if (res.headersSent) return;
  res.status(status).json({ error: mensaje, detalles });
}

module.exports = { notFound, errorHandler };
