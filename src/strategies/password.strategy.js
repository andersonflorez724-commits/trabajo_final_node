'use strict';

const { LoginStrategy } = require('./login.strategy');
const { cuentaRepository } = require('../repositories/cuenta.repository');
const { verificarPassword } = require('../utils/crypto');
const { UnauthorizedError, ForbiddenError } = require('../utils/errors');
const { Cuenta } = require('../models/cuenta.model');

/**
 * Estrategia de ingreso por correo y contrasena.
 */
class PasswordStrategy extends LoginStrategy {
  get nombre() {
    return 'password';
  }

  async autenticar({ correo, password }) {
    const fila = await cuentaRepository.buscarPorCorreo(correo);

    // Mismo mensaje tanto si el correo no existe como si la clave es incorrecta.
    if (!fila) {
      throw new UnauthorizedError('Correo o contrasena incorrectos');
    }

    const coincide = await verificarPassword(password, fila.password_hash);
    if (!coincide) {
      throw new UnauthorizedError('Correo o contrasena incorrectos');
    }

    if (!fila.verificado) {
      throw new ForbiddenError('La cuenta no esta verificada. Revise su correo');
    }

    return Cuenta.fromRow(fila);
  }
}

module.exports = { PasswordStrategy };
