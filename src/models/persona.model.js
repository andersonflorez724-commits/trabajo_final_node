'use strict';

const { calcularEdad } = require('../utils/validators');

/**
 * Modelo de dominio de una persona (tabla USUARIO). Encapsula sus datos con
 * campos privados y expone getters controlados.
 */
class Persona {
  #id;
  #nombres;
  #apellidos;
  #fechaNacimiento;
  #ciudad;
  #correo;
  #estado;

  constructor({ id = null, nombres, apellidos, fechaNacimiento, ciudad, correo = null, estado = 1 }) {
    this.#id = id;
    this.#nombres = String(nombres || '').trim();
    this.#apellidos = String(apellidos || '').trim();
    this.#fechaNacimiento = String(fechaNacimiento || '').slice(0, 10);
    this.#ciudad = String(ciudad || '').trim();
    this.#correo = correo ? String(correo).trim().toLowerCase() : null;
    this.#estado = Number(estado);
  }

  get id() {
    return this.#id;
  }

  get nombres() {
    return this.#nombres;
  }

  get apellidos() {
    return this.#apellidos;
  }

  get fechaNacimiento() {
    return this.#fechaNacimiento;
  }

  get ciudad() {
    return this.#ciudad;
  }

  get correo() {
    return this.#correo;
  }

  get estado() {
    return this.#estado;
  }

  get nombreCompleto() {
    return `${this.#nombres} ${this.#apellidos}`.trim();
  }

  // La edad siempre se calcula en el servidor.
  get edad() {
    return calcularEdad(this.#fechaNacimiento);
  }

  toJSON({ telefonos = [], perfiles = [] } = {}) {
    return {
      id: Number(this.#id),
      nombres: this.#nombres,
      apellidos: this.#apellidos,
      nombreCompleto: this.nombreCompleto,
      fechaNacimiento: this.#fechaNacimiento,
      edad: this.edad,
      ciudad: this.#ciudad,
      correo: this.#correo,
      estado: this.#estado,
      telefonos,
      perfiles
    };
  }

  static fromRow(row) {
    if (!row) return null;
    return new Persona({
      id: row.id,
      nombres: row.nombres,
      apellidos: row.apellidos,
      fechaNacimiento: row.fecha_nacimiento instanceof Date
        ? row.fecha_nacimiento.toISOString().slice(0, 10)
        : row.fecha_nacimiento,
      ciudad: row.ciudad,
      correo: row.correo,
      estado: row.estado
    });
  }
}

module.exports = { Persona };
