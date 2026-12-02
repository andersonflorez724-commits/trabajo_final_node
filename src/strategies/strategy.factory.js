'use strict';

const { PasswordStrategy } = require('./password.strategy');
const { GoogleStrategy } = require('./google.strategy');
const { FacebookStrategy } = require('./facebook.strategy');
const { AppError } = require('../utils/errors');

/**
 * Patron Factory Method: construye la estrategia concreta segun el proveedor.
 * Agregar un proveedor nuevo solo requiere extender este mapa.
 */
function crearEstrategia(proveedor) {
  switch (String(proveedor || '').toLowerCase()) {
    case 'password':
    case 'correo':
      return new PasswordStrategy();
    case 'google':
      return new GoogleStrategy();
    case 'facebook':
      return new FacebookStrategy();
    default:
      throw new AppError(400, `Proveedor de autenticacion no soportado: ${proveedor}`);
  }
}

module.exports = { crearEstrategia };
