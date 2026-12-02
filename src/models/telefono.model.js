'use strict';

class Telefono {
  #id;
  #usuarioId;
  #numero;
  #tipo;
  #estado;

  constructor({ id = null, usuarioId, numero, tipo, estado = 1 }) {
    this.#id = id;
    this.#usuarioId = Number(usuarioId);
    this.#numero = String(numero || '').trim();
    this.#tipo = String(tipo || '').trim();
    this.#estado = Number(estado);
  }

  get id() {
    return this.#id;
  }

  get usuarioId() {
    return this.#usuarioId;
  }

  get numero() {
    return this.#numero;
  }

  get tipo() {
    return this.#tipo;
  }

  get estado() {
    return this.#estado;
  }

  toJSON() {
    return {
      id: Number(this.#id),
      usuarioId: this.#usuarioId,
      numero: this.#numero,
      tipo: this.#tipo,
      estado: this.#estado,
      activo: this.#estado === 1
    };
  }

  static fromRow(row) {
    if (!row) return null;
    return new Telefono({
      id: row.id,
      usuarioId: row.usuario_id,
      numero: row.numero,
      tipo: row.tipo,
      estado: row.estado
    });
  }
}

module.exports = { Telefono };
