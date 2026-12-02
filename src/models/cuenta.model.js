'use strict';

const { esCorreoValido, normalizarCorreo } = require('../utils/validators');
const { ValidationError } = require('../utils/errors');

/**
 * Modelo de dominio de una cuenta. Usa campos privados (#) y acceso
 * controlado por getters/setters que validan (encapsulamiento).
 */
class Cuenta {
  #id;
  #correo;
  #nombre;
  #verificado;
  #estado;
  #creadoEn;

  constructor({ id = null, correo, nombre, verificado = false, estado = 1, creadoEn = null }) {
    this.#id = id;
    this.correo = correo;
    this.nombre = nombre;
    this.#verificado = Boolean(verificado);
    this.#estado = Number(estado);
    this.#creadoEn = creadoEn;
  }

  get id() {
    return this.#id;
  }

  get correo() {
    return this.#correo;
  }

  set correo(valor) {
    const normalizado = normalizarCorreo(valor);
    if (!esCorreoValido(normalizado)) {
      throw new ValidationError([{ campo: 'correo', mensaje: 'Correo invalido' }]);
    }
    this.#correo = normalizado;
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(valor) {
    const texto = String(valor || '').trim();
    if (texto.length < 2 || texto.length > 120) {
      throw new ValidationError([{ campo: 'nombre', mensaje: 'Nombre invalido' }]);
    }
    this.#nombre = texto;
  }

  get verificado() {
    return this.#verificado;
  }

  get estado() {
    return this.#estado;
  }

  get creadoEn() {
    return this.#creadoEn;
  }

  estaActiva() {
    return this.#estado === 1;
  }

  // Representacion segura: nunca incluye hash de contrasena.
  toPublic() {
    return {
      id: Number(this.#id),
      correo: this.#correo,
      nombre: this.#nombre,
      verificado: this.#verificado,
      creadoEn: this.#creadoEn
    };
  }

  static fromRow(row) {
    if (!row) return null;
    return new Cuenta({
      id: row.id,
      correo: row.correo,
      nombre: row.nombre,
      verificado: row.verificado,
      estado: row.estado,
      creadoEn: row.creado_en
    });
  }
}

module.exports = { Cuenta };
