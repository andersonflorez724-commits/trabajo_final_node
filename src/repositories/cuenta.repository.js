'use strict';

const { sql } = require('../config/db');

// Patron Repository: todo el acceso SQL de cuentas vive aqui.
const cuentaRepository = {
  async crear({ correo, passwordHash, nombre, verificado = false }) {
    const [row] = await sql`
      INSERT INTO authentication.cuenta (correo, password_hash, nombre, verificado)
      VALUES (${correo}, ${passwordHash}, ${nombre}, ${verificado})
      RETURNING id, correo, nombre, verificado, estado, creado_en
    `;
    return row;
  },

  async buscarPorCorreo(correo) {
    const [row] = await sql`
      SELECT id, correo, nombre, password_hash, verificado, estado, creado_en
      FROM authentication.cuenta
      WHERE correo = ${correo}
      LIMIT 1
    `;
    return row || null;
  },

  async buscarPorId(id) {
    const [row] = await sql`
      SELECT id, correo, nombre, verificado, estado, creado_en
      FROM authentication.cuenta
      WHERE id = ${id}
      LIMIT 1
    `;
    return row || null;
  },

  async marcarVerificado(id) {
    const [row] = await sql`
      UPDATE authentication.cuenta
      SET verificado = TRUE
      WHERE id = ${id}
      RETURNING id, correo, nombre, verificado, estado, creado_en
    `;
    return row || null;
  },

  // Anula la contrasena cuando el correo se toma por un proveedor OAuth.
  async anularPasswordYVerificar(id) {
    const [row] = await sql`
      UPDATE authentication.cuenta
      SET password_hash = NULL, verificado = TRUE
      WHERE id = ${id}
      RETURNING id, correo, nombre, verificado, estado, creado_en
    `;
    return row || null;
  }
};

module.exports = { cuentaRepository };
