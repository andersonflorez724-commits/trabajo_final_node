'use strict';

/**
 * Contrato base del patron Strategy: cada metodo de ingreso implementa
 * autenticar() con la misma firma. Los proveedores OAuth ademas exponen
 * crearUrlAutorizacion().
 */
class LoginStrategy {
  get nombre() {
    throw new Error('La estrategia debe declarar su nombre');
  }

  async autenticar() {
    throw new Error('Metodo autenticar no implementado');
  }
}

module.exports = { LoginStrategy };
