'use strict';

const { sql } = require('../config/db');

// Patron Repository: aisla todo el SQL de personas.
const usuarioRepository = {
  async listarActivos() {
    return sql`
      SELECT id, nombres, apellidos, fecha_nacimiento, ciudad, correo, estado
      FROM personal_management.usuario
      WHERE estado = 1
      ORDER BY id
    `;
  },

  async obtenerPorId(id) {
    const [row] = await sql`
      SELECT id, nombres, apellidos, fecha_nacimiento, ciudad, correo, estado
      FROM personal_management.usuario
      WHERE id = ${id} AND estado = 1
      LIMIT 1
    `;
    return row || null;
  },

  async existeActivo(id) {
    const [row] = await sql`
      SELECT id FROM personal_management.usuario
      WHERE id = ${id} AND estado = 1
      LIMIT 1
    `;
    return Boolean(row);
  },

  async crear({ nombres, apellidos, fechaNacimiento, ciudad, correo }) {
    const [row] = await sql`
      INSERT INTO personal_management.usuario (nombres, apellidos, fecha_nacimiento, ciudad, correo)
      VALUES (${nombres}, ${apellidos}, ${fechaNacimiento}, ${ciudad}, ${correo})
      RETURNING id, nombres, apellidos, fecha_nacimiento, ciudad, correo, estado
    `;
    return row;
  },

  async actualizar(id, { nombres, apellidos, fechaNacimiento, ciudad, correo }) {
    const [row] = await sql`
      UPDATE personal_management.usuario
      SET nombres = ${nombres},
          apellidos = ${apellidos},
          fecha_nacimiento = ${fechaNacimiento},
          ciudad = ${ciudad},
          correo = ${correo}
      WHERE id = ${id} AND estado = 1
      RETURNING id, nombres, apellidos, fecha_nacimiento, ciudad, correo, estado
    `;
    return row || null;
  },

  // Borrado logico.
  async eliminarLogico(id) {
    const [row] = await sql`
      UPDATE personal_management.usuario
      SET estado = 0
      WHERE id = ${id} AND estado = 1
      RETURNING id
    `;
    return row || null;
  }
};

module.exports = { usuarioRepository };
