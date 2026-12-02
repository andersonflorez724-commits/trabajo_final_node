'use strict';

// Envuelve controladores async para que los rechazos lleguen al manejador central.
function asyncHandler(fn) {
  return function (req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = { asyncHandler };
