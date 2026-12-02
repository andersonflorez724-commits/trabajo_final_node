'use strict';

class RedSocial {
  #id;
  #nombre;

  constructor({ id = null, nombre }) {
    this.#id = id;
    this.#nombre = String(nombre || '').trim();
  }

  get id() {
    return this.#id;
  }

  get nombre() {
    return this.#nombre;
  }

  toJSON() {
    return { id: Number(this.#id), nombre: this.#nombre };
  }

  static fromRow(row) {
    if (!row) return null;
    return new RedSocial({ id: row.id, nombre: row.nombre });
  }
}

module.exports = { RedSocial };
